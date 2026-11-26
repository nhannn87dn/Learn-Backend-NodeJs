import axios from 'axios'

export const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api/v1',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

// BE trả về { success, statusCode, message, data } -> chỉ lấy phần data
axiosClient.interceptors.response.use((res) => res.data.data)

export const getErrorMessage = (error: unknown) =>
  axios.isAxiosError(error)
    ? (error.response?.data?.message ?? error.message)
    : 'Đã có lỗi xảy ra'
