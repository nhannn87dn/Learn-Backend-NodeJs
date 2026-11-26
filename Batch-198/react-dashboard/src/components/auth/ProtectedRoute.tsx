import type { ReactNode } from 'react'
import { useAuth } from '@/hooks/use-auth'
import type { AuthRole } from '@/stores/use-auth-store'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

interface ProtectedRouteProps {
    children?: ReactNode
    /** Nếu có: chỉ các role này mới được truy cập */
    roles?: readonly AuthRole[]
}

const ProtectedRoute = ({ children, roles }: ProtectedRouteProps) => {
    const { isAuthenticated, hasRoles } = useAuth()
    const location = useLocation()

    /**
     * User is not authenticated
     * -> redirect to login page
     *
     * Save current location so we can redirect
     * back after successful login.
     */
    if (!isAuthenticated) {
        return (
            <Navigate
                to="/auth/sign-in"
                replace
                state={{ from: location }}
            />
        )
    }

    /**
     * Authenticated but role is not allowed
     * -> redirect to forbidden page
     */
    if (roles && !hasRoles(roles)) {
        return <Navigate to="/errors/forbidden" replace />
    }

    /**
     * User is authenticated
     * -> render child route
     */
    return children ? <>{children}</> : <Outlet />
}

export default ProtectedRoute

