'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { 
  BarChart3, ShoppingBag, Package, LogOut, Plus, Trash2, 
  X, Check, Sparkles, AlertCircle, RefreshCw
} from 'lucide-react'

interface Category {
  id: string
  name: string
  slug: string
}

interface Product {
  id: string
  category_id: string
  name: string
  slug: string
  description: string
  price: number
  old_price: number
  stock: number
  images: string[]
  variations: any
  created_at: string
  categories?: { name: string }
}

interface AdminProductsProps {
  initialProducts: Product[]
  initialCategories: Category[]
}

export default function AdminProductsClient({ initialProducts, initialCategories }: AdminProductsProps) {
  const router = useRouter()
  const supabase = createClient()

  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [categories] = useState<Category[]>(initialCategories)
  const [showAddForm, setShowAddForm] = useState(false)
  const [loading, setLoading] = useState(false)

  // Form Fields
  const [name, setName] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [price, setPrice] = useState('')
  const [oldPrice, setOldPrice] = useState('')
  const [stock, setStock] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [variationsJson, setVariationsJson] = useState('{\n  "sizes": ["1.5 Feet", "2 Feet"]\n}')

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  // Create Product Submit
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // Parse variations
    let parsedVariations = {}
    try {
      if (variationsJson.trim()) {
        parsedVariations = JSON.parse(variationsJson)
      }
    } catch (err) {
      alert('Invalid Variations JSON. Please correct the format.')
      setLoading(false)
      return
    }

    // Generate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    
    // Split images
    const imagesArray = imageUrl.trim() ? imageUrl.split(',').map((img) => img.trim()) : []

    try {
      const payload = {
        name,
        slug,
        category_id: categoryId,
        price: Number(price),
        old_price: oldPrice ? Number(oldPrice) : 0,
        stock: Number(stock),
        description,
        images: imagesArray.length > 0 ? imagesArray : ['https://images.unsplash.com/photo-1522069169874-c58ec4b76be5'],
        variations: parsedVariations
      }

      const { data, error } = await supabase
        .from('products')
        .insert(payload)
        .select()
        .single()

      if (error) throw error

      if (data) {
        // Find category name to append to local state
        const cat = categories.find((c) => c.id === categoryId)
        const newProductWithCategory = {
          ...data,
          categories: { name: cat ? cat.name : 'Unknown' }
        }

        // Update local state list
        setProducts((prev) => [newProductWithCategory, ...prev])
        
        // Reset form fields
        setName('')
        setCategoryId('')
        setPrice('')
        setOldPrice('')
        setStock('')
        setDescription('')
        setImageUrl('')
        setVariationsJson('{\n  "sizes": ["1.5 Feet", "2 Feet"]\n}')
        setShowAddForm(false)
      }
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Failed to insert product record.')
    } finally {
      setLoading(false)
    }
  }

  // Delete Product
  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product? This action is permanent.')) return

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

      if (error) throw error

      // Update local state list
      setProducts((prev) => prev.filter((p) => p.id !== productId))
    } catch (err: any) {
      console.error(err)
      alert(err.message || 'Failed to delete product.')
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-100 text-slate-800">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="hidden md:flex w-64 flex-col bg-slate-900 text-slate-400">
        <div className="flex h-16 items-center px-6 border-b border-slate-800 bg-slate-950">
          <Sparkles className="h-5 w-5 text-emerald-400 mr-2" />
          <span className="text-sm font-bold tracking-wider text-white">AquaStore Control</span>
        </div>
        <nav className="flex-1 space-y-1 px-4 py-6">
          <Link
            href="/admin"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-800 hover:text-white transition"
          >
            <BarChart3 className="h-4 w-4" />
            <span>Dashboard</span>
          </Link>
          <Link
            href="/admin/products"
            className="flex items-center gap-3 rounded-md bg-slate-800 px-3 py-2 text-sm font-semibold text-white transition"
          >
            <Package className="h-4 w-4" />
            <span>Manage Inventory</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-slate-800 hover:text-white transition"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Storefront</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-red-950 hover:text-red-400 transition"
          >
            <LogOut className="h-4 w-4" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* TOP BAR */}
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <h1 className="text-lg font-bold text-slate-950">Catalog Inventory</h1>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 py-1.5 shadow"
          >
            {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            <span>{showAddForm ? 'Close Form' : 'Add Product'}</span>
          </button>
        </header>

        {/* WORKSPACE */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* ADD PRODUCT FORM PANEL */}
          {showAddForm && (
            <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 space-y-4 animate-fade-in-down">
              <h2 className="text-sm font-bold text-slate-950 pb-2 border-b border-slate-100 uppercase tracking-wide">
                Upload New Product to Catalogue
              </h2>
              
              <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className="space-y-4">
                  
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Product Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Canister Filter 15W"
                      className="w-full rounded border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Category *</label>
                    <select
                      required
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full rounded border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-emerald-500"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Price Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-500 uppercase">Sale Price (৳) *</label>
                      <input
                        type="number"
                        required
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="e.g. 1500"
                        className="w-full rounded border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-slate-500 uppercase">Old Price (৳)</label>
                      <input
                        type="number"
                        value={oldPrice}
                        onChange={(e) => setOldPrice(e.target.value)}
                        placeholder="e.g. 1800"
                        className="w-full rounded border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Stock */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Initial Stock *</label>
                    <input
                      type="number"
                      required
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      placeholder="e.g. 50"
                      className="w-full rounded border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Image URL */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Image URLs (comma separated)</label>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..., https://..."
                      className="w-full rounded border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>

                </div>

                <div className="space-y-4">
                  {/* Description */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase">Description</label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Detailed specifications and descriptions..."
                      className="w-full rounded border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Variations JSON */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
                      Variations JSON Configuration 
                    </label>
                    <textarea
                      rows={5}
                      value={variationsJson}
                      onChange={(e) => setVariationsJson(e.target.value)}
                      className="w-full rounded border border-slate-200 px-3 py-1.5 text-xs font-mono outline-none bg-slate-50 focus:border-emerald-500"
                    />
                    <span className="text-[10px] text-slate-400 block">
                      Define choices as array lists. Example: {"{"}&quot;sizes&quot;: [&quot;Small&quot;, &quot;Large&quot;]{"}"}
                    </span>
                  </div>

                  {/* Action button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 shadow-md transition disabled:bg-slate-400"
                    >
                      {loading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Publishing Product...
                        </>
                      ) : (
                        <>
                          <Check className="h-4 w-4" />
                          Add Product to Stock
                        </>
                      )}
                    </button>
                  </div>

                </div>

              </form>
            </div>
          )}

          {/* CATALOGUE LISTING TABLE */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 bg-slate-50/50">
              <h2 className="text-base font-bold text-slate-950">Active Catalogue Items ({products.length})</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="p-4 w-16">Preview</th>
                    <th className="p-4">Product Details</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price (৳)</th>
                    <th className="p-4">Stock Levels</th>
                    <th className="p-4">Variations</th>
                    <th className="p-4 text-center">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500 font-medium">
                        The store catalogue has no products. Click &quot;Add Product&quot; to begin.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="hover:bg-slate-50/50">
                        {/* Preview */}
                        <td className="p-4">
                          <div className="h-10 w-10 overflow-hidden rounded border border-slate-200">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={product.images[0] || 'https://images.unsplash.com/photo-1522069169874-c58ec4b76be5'}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </td>

                        {/* Details */}
                        <td className="p-4 font-semibold text-slate-800">
                          {product.name}
                        </td>

                        {/* Category */}
                        <td className="p-4 text-slate-500">
                          {product.categories?.name}
                        </td>

                        {/* Price */}
                        <td className="p-4 font-mono font-bold text-slate-900">
                          ৳{Number(product.price).toLocaleString()}
                        </td>

                        {/* Stock */}
                        <td className="p-4 font-mono">
                          <span className={`font-bold ${product.stock > 10 ? 'text-slate-800' : 'text-red-600'}`}>
                            {product.stock} items
                          </span>
                        </td>

                        {/* Variations */}
                        <td className="p-4 font-mono text-[10px] text-slate-500 max-w-xs truncate">
                          {product.variations && Object.keys(product.variations).length > 0 
                            ? JSON.stringify(product.variations) 
                            : 'None'}
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleDeleteProduct(product.id)}
                            className="text-slate-400 hover:text-red-500 p-1.5 rounded-full hover:bg-red-50 transition"
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </main>
      </div>

    </div>
  )
}
