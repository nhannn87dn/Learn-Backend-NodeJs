import { Link } from 'react-router'
import type { Product } from '../types'
import { finalPrice, formatPrice } from '../lib/format'

export default function ProductCard({ product: p }: { product: Product }) {
  return (
    <Link
      to={`/products/${p._id}`}
      className="group overflow-hidden rounded-lg border border-gray-200 bg-white transition hover:shadow-md"
    >
      <div className="aspect-square bg-gray-100">
        {p.thumbnail ? (
          <img src={p.thumbnail} alt={p.product_name} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">No image</div>
        )}
      </div>
      <div className="space-y-1 p-3">
        <p className="text-xs text-gray-500">{p.brand?.brand_name} · {p.category?.category_name}</p>
        <h3 className="line-clamp-2 font-medium group-hover:text-indigo-600">{p.product_name}</h3>
        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-indigo-600">{formatPrice(finalPrice(p.price, p.discount))}</span>
          {p.discount > 0 && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(p.price)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
