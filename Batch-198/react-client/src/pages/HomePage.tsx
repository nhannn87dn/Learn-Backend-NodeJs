import { Link } from 'react-router'


export default function HomePage() {

  return (
    <div className="space-y-10">
      <section className="rounded-xl bg-indigo-500 px-8 py-16 text-white">
        <h1 className="text-3xl font-bold md:text-4xl">Chào mừng đến MyShop</h1>
        <p className="mt-3 max-w-xl text-indigo-100">Demo gọi public API từ backend Express.</p>
        <Link to="/products" className="mt-6 inline-block rounded bg-white px-5 py-2 font-medium text-indigo-600">
          Xem sản phẩm
        </Link>
      </section>

      
    </div>
  )
}
