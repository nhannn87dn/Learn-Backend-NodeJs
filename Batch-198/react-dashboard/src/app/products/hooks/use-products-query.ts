import { useCallback, useEffect, useState } from "react"
import { isCancel } from "axios"
import { useSearchParams } from "react-router-dom"

import axiosClient from "@/lib/axiosClient"
import { getErrorMessage } from "@/lib/get-error-message"

export type Product = {
  _id: string
  product_name: string
  category: {
    _id: string
    category_name: string
  }
  brand?: {
    _id: string
    brand_name: string
  } | null
  description?: string
  discount?: number
  model_year?: number
  price: number
  stock: number
  thumbnail: string
}

export type ProductsResponse = {
  data: Product[]
  metadata: {
    totalPages: number
    page: number
    limit: number
    totalRecords: number
  }
}

export type FilterOption = {
  _id: string
  name: string
}

type RawFilterOption = {
  _id: string
  name?: string
  category_name?: string
  brand_name?: string
}

export type ProductFilters = {
  search: string
  category: string
  brand: string
}

const DEFAULT_LIMIT = 10

/**
 * URL là nguồn dữ liệu duy nhất cho phân trang và lọc:
 * /products?page=2&limit=10&search=abc&category=<id>&brand=<id>
 * -> F5, copy link, nút Back/Forward đều giữ đúng trạng thái.
 */
export function useProductsQuery() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [productResponse, setProductResponse] = useState<ProductsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const page = Math.max(Number(searchParams.get("page")) || 1, 1)
  const limit = Math.max(Number(searchParams.get("limit")) || DEFAULT_LIMIT, 1)
  const search = searchParams.get("search") ?? ""
  const category = searchParams.get("category") ?? ""
  const brand = searchParams.get("brand") ?? ""

  useEffect(() => {
    const controller = new AbortController()

    const fetchProducts = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const response = await axiosClient.get("/v1/products", {
          params: {
            page,
            limit,
            search: search || undefined,
            category: category || undefined,
            brand: brand || undefined,
          },
          signal: controller.signal,
        })
        setProductResponse(response.data.data)
      } catch (error) {
        if (isCancel(error)) return
        setError(getErrorMessage(error, "Unable to load products"))
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    fetchProducts()

    return () => controller.abort()
  }, [page, limit, search, category, brand, refreshKey])

  const totalPages = productResponse?.metadata.totalPages ?? 1

  // Đang ở trang không còn dữ liệu (vd. mở link cũ) -> lùi về trang cuối
  useEffect(() => {
    if (!isLoading && productResponse && page > totalPages) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set("page", String(totalPages))
        return next
      }, { replace: true })
    }
  }, [isLoading, page, productResponse, setSearchParams, totalPages])

  const goToPage = useCallback((nextPage: number) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.set("page", String(Math.max(nextPage, 1)))
      return next
    })
  }, [setSearchParams])

  /** Cập nhật một phần filter, giá trị rỗng sẽ bị xóa khỏi URL và quay về trang 1. */
  const setFilters = useCallback((patch: Partial<ProductFilters>, options?: { replace?: boolean }) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }
      next.set("page", "1")
      return next
    }, options)
  }, [setSearchParams])

  const resetFilters = useCallback(() => {
    setFilters({ search: "", category: "", brand: "" })
  }, [setFilters])

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), [])

  return {
    products: productResponse?.data ?? [],
    metadata: productResponse?.metadata,
    page,
    limit,
    totalPages,
    filters: { search, category, brand } satisfies ProductFilters,
    isLoading,
    error,
    goToPage,
    setFilters,
    resetFilters,
    refresh,
  }
}

/** Danh sách category và brand cho ô lọc / form. */
export function useFilterOptions() {
  const [categoryOptions, setCategoryOptions] = useState<FilterOption[]>([])
  const [brandOptions, setBrandOptions] = useState<FilterOption[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    const toOptions = (items: RawFilterOption[], nameKey: "category_name" | "brand_name") =>
      items.map((option) => ({ _id: option._id, name: option.name ?? option[nameKey] ?? "" }))

    const load = async () => {
      try {
        const [categories, brands] = await Promise.all([
          axiosClient.get("/v1/categories", { signal: controller.signal }),
          axiosClient.get("/v1/brands", { signal: controller.signal }),
        ])
        setCategoryOptions(toOptions(categories.data.data, "category_name"))
        setBrandOptions(toOptions(brands.data.data, "brand_name"))
      } catch (error) {
        if (!isCancel(error)) setError(getErrorMessage(error, "Unable to load filter options"))
      }
    }

    load()

    return () => controller.abort()
  }, [])

  return { categoryOptions, brandOptions, error }
}
