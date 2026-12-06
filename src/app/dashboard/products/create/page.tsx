'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MultiStepProductForm, ProductFormData } from '@/components/products/multi-step-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function CreateProductPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (data: ProductFormData) => {
    setIsLoading(true)

    try {
      // Prepare product data for API (JSON format, not FormData)
      // 1) Upload each selected image and collect its URL
      const files: File[] = data.step3.images || []
      const altTexts: string[] = data.step3.altTexts || []
      const primaryIndex = data.step3.primaryImageIndex ?? 0
      const uploadedImages: { url: string; altText: string; isPrimary: boolean }[] = []

      for (let i = 0; i < files.length; i++) {
        const formData = new FormData()
        formData.append('file', files[i])
        formData.append('filename', files[i].name)

        const uploadRes = await fetch('/api/images/upload', {
          method: 'POST',
          credentials: 'include',
          body: formData,
        })
        const uploadJson = await uploadRes.json()

        if (!uploadJson.success) {
          throw new Error(uploadJson.error || `Failed to upload ${files[i].name}`)
        }

        uploadedImages.push({
          url: uploadJson.data.url,
          altText: altTexts[i] || '',
          isPrimary: i === primaryIndex,
        })
      }

      // 2) Prepare product data for API (JSON), including the uploaded image URLs
      const productData = {
        name: data.step1.name,
        category: data.step1.category,
        status: data.step1.status,
        description: data.step2.description,
        specifications: data.step2.specifications,
        tags: data.step2.tags,
        price: data.step4.price,
        costPrice: data.step4.costPrice,
        stock: data.step4.stock,
        lowStockThreshold: data.step4.lowStockThreshold,
        images: uploadedImages,
      }

      // Submit to API
      const response = await fetch('/api/products', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData)
      })

      const result = await response.json()

      if (!result.success) {
        throw new Error(result.error?.message || 'Failed to create product')
      }

      // Show success message
      alert('Product created successfully!')

      // Redirect to products page on success
      router.push('/dashboard/products')
    } catch (error) {
      console.error('Error creating product:', error)
      alert(`Error creating product: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/products">
          <Button variant="outline" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Product</h1>
          <p className="text-muted-foreground">
            Add a new product to your catalog
          </p>
        </div>
      </div>

      {/* Form */}
      <MultiStepProductForm
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </div>
  )
}
