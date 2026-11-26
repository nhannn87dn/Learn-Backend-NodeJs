import { Link, useParams } from 'react-router'
import { getProduct } from '../lib/api'
import { useFetch } from '../lib/useFetch'
import { finalPrice, formatPrice } from '../lib/format'
import { ErrorBox, Loading } from '../components/Status'

export default function ProductDetailPage() {
  const { id = '' } = useParams()
  const { data: p, loading, error } = useFetch(() => getProduct(id), [id])

  if (loading) return <Loading />
  if (error) return <ErrorBox message={error} />
  if (!p) return null

  return (
    <div className="space-y-6">
      <Link to="/products" className="text-sm text-indigo-600">← Quay lại</Link>
      <div className="grid gap-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-lg bg-gray-100">
          {p.thumbnail && <img src={p.thumbnail} alt={p.product_name} className="h-full w-full object-cover" />}
        </div>
        <div className="space-y-4">
          <h1 className="text-2xl font-bold">{p.product_name}</h1>
          <p className="text-sm text-gray-500">{p.brand?.brand_name} · {p.category?.category_name} · {p.model_year}</p>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-semibold text-indigo-600">{formatPrice(finalPrice(p.price, p.discount))}</span>
            {p.discount > 0 && (
              <>
                <span className="text-gray-400 line-through">{formatPrice(p.price)}</span>
                <span className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-600">-{p.discount}%</span>
              </>
            )}
          </div>
          <p className="text-gray-700">{p.description}</p>
          <p className="text-sm">Còn lại: {p.stock}</p>
        </div>
      </div>
    </div>
  )
}
