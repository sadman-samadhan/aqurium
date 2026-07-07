import { createClient } from '@/utils/supabase/server'
import AdminProductsClient from '@/components/AdminProductsClient'

export const revalidate = 0 // Disable cache for live inventory lists

export default async function AdminProductsPage() {
  const supabase = await createClient()

  // Fetch products
  const { data: products } = await supabase
    .from('products')
    .select('*, categories(name)')
    .order('created_at', { ascending: false })

  // Fetch categories for product creation select dropdown
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  return (
    <AdminProductsClient 
      initialProducts={products || []} 
      initialCategories={categories || []} 
    />
  )
}
