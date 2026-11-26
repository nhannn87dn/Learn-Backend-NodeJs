import { isAxiosError } from "axios"

/** Lấy message lỗi từ BE (response.data.message), nếu không có thì dùng fallback. */
export function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) return error.response?.data?.message ?? fallback
  return error instanceof Error ? error.message : fallback
}
