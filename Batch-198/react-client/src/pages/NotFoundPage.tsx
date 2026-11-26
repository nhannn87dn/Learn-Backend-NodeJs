import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="mt-2 text-gray-500">Không tìm thấy trang.</p>
      <Link to="/" className="mt-4 inline-block text-indigo-600">Về trang chủ</Link>
    </div>
  )
}
