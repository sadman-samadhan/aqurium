import { createClient } from '@/utils/supabase/server'
import HomePageClient from '@/components/HomePageClient'

export const revalidate = 0 // Disable cache to get live inventory status

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch Categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  // Fetch Products
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <HomePageClient 
      initialProducts={products || []} 
      initialCategories={categories || []} 
    />
  )
}
