export interface Brand {
  _id: string
  brand_name: string
  slug?: string
}

export interface Category {
  _id: string
  category_name: string
  slug?: string
}

export interface Product {
  _id: string
  product_name: string
  description: string
  price: number
  discount: number
  model_year?: number
  stock: number
  thumbnail?: string
  slug: string
  brand?: Brand
  category?: Category
}

export interface Paginated<T> {
  data: T[]
  metadata: { page: number; limit: number; totalRecords: number; totalPages: number }
}
