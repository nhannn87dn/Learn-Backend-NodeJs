import { axiosClient } from './axiosClient'
import type { Brand, Category, Paginated, Product } from '../types'

// Danh sách của BE có thể là mảng hoặc { data, metadata } -> chuẩn hoá về mảng
const toList = <T,>(res: unknown): T[] =>
  Array.isArray(res) ? res : ((res as Paginated<T>)?.data ?? [])

export const getProducts = (params?: Record<string, unknown>) =>
  axiosClient.get<unknown, Paginated<Product>>('/products', { params })

export const getProduct = (id: string) =>
  axiosClient.get<unknown, Product>(`/products/${id}`)

export const getCategories = async () =>
  toList<Category>(await axiosClient.get('/categories'))

export const getBrands = async () =>
  toList<Brand>(await axiosClient.get('/brands'))
