'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { isPublicRoute, isAuthRoute, canAccessRoute, getRedirectPath } from '@/config/routes';
import { getStoredAdminSession } from '@/config/permissions';
import { getPosStaffSession } from '@/config/posAuth';

interface AuthMiddlewareProps {
  children: React.ReactNode;
}

export default function AuthMiddleware({ children }: AuthMiddlewareProps) {
  const { user, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    // If it's a public route, allow access
    if (isPublicRoute(pathname)) {
      return;
    }

    // A store cashier's session lives outside the owner's AuthContext —
    // see ProtectedRoute.tsx for the matching bypass.
    if (pathname.startsWith('/seller/pos') && getPosStaffSession()) {
      return;
    }

    // If not authenticated and not on an auth route, redirect to login
    if (!isAuthenticated && !isAuthRoute(pathname)) {
      router.push('/login');
      return;
    }

    // If authenticated and on an auth route, redirect to appropriate dashboard
    if (isAuthenticated && isAuthRoute(pathname)) {
      // During logout, React state updates can lag behind route changes.
      // If the token is already cleared, do not redirect back to a protected page.
      const storedToken =
        localStorage.getItem('admin_token') || localStorage.getItem('seller_token');
      if (!storedToken) {
        return;
      }
      const stored = getStoredAdminSession();
      const redirectPath = stored?.role
        ? getRedirectPath(stored.role)
        : user
          ? getRedirectPath(user.role)
          : '/login';
      router.push(redirectPath);
      return;
    }

    const stored = getStoredAdminSession();
    const accessRole = stored?.role ?? user?.role;
    const accessPerms = stored?.permissions ?? user?.permissions ?? [];

    // If authenticated but doesn't have access to the current route
    if (isAuthenticated && accessRole && !canAccessRoute(pathname, accessRole, accessPerms)) {
      router.push('/unauthorized');
      return;
    }
  }, [loading, isAuthenticated, user, pathname, router]);

  // Public onboarding and seller login don't need the stored seller session
  // to render. Protected pages still wait for authentication.
  const isPartnerEntry = pathname === '/partner-with-us' || pathname === '/partner-with-us/login';
  if (loading && !isPartnerEntry) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return <>{children}</>;
}
