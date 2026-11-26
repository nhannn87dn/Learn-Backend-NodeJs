export function Loading() {
  return <p className="py-10 text-center text-gray-500">Đang tải...</p>
}

export function ErrorBox({ message }: { message: string }) {
  return (
    <p className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
      Lỗi: {message}
    </p>
  )
}
