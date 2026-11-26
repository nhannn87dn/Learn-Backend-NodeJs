//custom hook useAuth.ts

import { isAxiosError } from "axios"
import axiosClient from "@/lib/axiosClient"
import { useAuthStore } from "@/stores/use-auth-store"
import type { AuthRole, IAuthUser } from "@/stores/use-auth-store"

export const useAuth = () => {
    const { user, accessToken, refreshToken, setAuth } = useAuthStore()

    const login = async(email: string, password: string) => {
        try {
            const response = await axiosClient.post('/v1/auth/login', {
                email,
                password,
            })

            const payload = response?.data?.data ?? response?.data
            const authAccessToken = payload?.accessToken ?? null
            const authRefreshToken = payload?.refreshToken ?? null

            if (response.status >= 200 && response.status < 300 && authAccessToken && authRefreshToken) {
                // BE login chỉ trả token -> lưu token trước để interceptor gắn Bearer, rồi lấy profile
                setAuth(null, authAccessToken, authRefreshToken)

                const profileRes = await axiosClient.get('/v1/auth/profile')
                const profile = profileRes?.data?.data ?? profileRes?.data
                const authUser: IAuthUser = {
                    id: profile?._id ?? profile?.id,
                    name: profile?.name,
                    email: profile?.email,
                    role: profile?.role,
                }

                setAuth(authUser, authAccessToken, authRefreshToken)
                return { success: true, user: authUser, accessToken: authAccessToken, refreshToken: authRefreshToken }
            }

            return { success: false, message: 'Login failed' }
        } catch (error) {
            console.error('Login error:', error)
            setAuth(null, null, null)
            const message = isAxiosError(error)
                ? error.response?.data?.message ?? error.message
                : 'Login failed'
            return { success: false, message }
        }
    }

    const logout = () => {
        setAuth(null, null, null)
    }
    const hasRoles = (roles: readonly AuthRole[], mode: 'some' | 'every' = 'some') => {
        if (!user || !user.role) return false
        const userRoles = [user.role]
        return userRoles[mode]((role) => roles.includes(role))
    }

    return {
        user,
        isAuthenticated: !!user && !!accessToken && !!refreshToken,
        accessToken,
        refreshToken,
        login,
        logout,
        hasRoles
    }
}
