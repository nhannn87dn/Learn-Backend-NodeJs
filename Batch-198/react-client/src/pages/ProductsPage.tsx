import { useSearchParams } from 'react-router'
import { getBrands, getCategories, getProducts } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import ProductCard from '../components/ProductCard'
import { ErrorBox, Loading } from '../components/Status'

const LIMIT = 8

export default function ProductsPage() {
  const [params, setParams] = useSearchParams()
  const page = Number(params.get('page') ?? 1)
  const search = params.get('search') ?? ''
  const category = params.get('category') ?? ''
  const brand = params.get('brand') ?? ''

  const { data: categories } = useFetch(getCategories)
  const { data: brands } = useFetch(getBrands)
  const { data, loading, error } = useFetch(
    () => getProducts({ page, limit: LIMIT, search, category, brand }),
    [page, search, category, brand],
  )

  // đổi filter thì quay về trang 1
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const totalPages = data?.metadata.totalPages ?? 1

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Sản phẩm</h1>

      <div className="flex flex-wrap gap-3">
        <input
          defaultValue={search}
          onKeyDown={(e) => e.key === 'Enter' && update('search', e.currentTarget.value)}
          placeholder="Tìm kiếm (Enter)..."
          className="rounded border border-gray-300 bg-white px-3 py-2"
        />
        <select value={category} onChange={(e) => update('category', e.target.value)} className="rounded border border-gray-300 bg-white px-3 py-2">
          <option value="">Tất cả danh mục</option>
          {categories?.map((c) => <option key={c._id} value={c._id}>{c.category_name}</option>)}
        </select>
        <select value={brand} onChange={(e) => update('brand', e.target.value)} className="rounded border border-gray-300 bg-white px-3 py-2">
          <option value="">Tất cả thương hiệu</option>
          {brands?.map((b) => <option key={b._id} value={b._id}>{b.brand_name}</option>)}
        </select>
      </div>

      {loading && <Loading />}
      {error && <ErrorBox message={error} />}
      {data && data.data.length === 0 && <p className="text-gray-500">Không có sản phẩm.</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {data?.data.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>

      <div className="flex items-center justify-center gap-4">
        <button disabled={page <= 1} onClick={() => update('page', String(page - 1))} className="rounded border bg-white px-4 py-2 disabled:opacity-40">
          Trước
        </button>
        <span className="text-sm">Trang {page} / {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => update('page', String(page + 1))} className="rounded border bg-white px-4 py-2 disabled:opacity-40">
          Sau
        </button>
      </div>
    </div>
  )
}
