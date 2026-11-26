export const formatPrice = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

export const finalPrice = (price: number, discount: number) =>
  price * (1 - discount / 100)
