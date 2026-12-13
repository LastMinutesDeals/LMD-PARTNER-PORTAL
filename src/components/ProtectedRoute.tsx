'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { ProtectedRouteProps, UserRole } from '@/types/auth';
import { canAccessRoute, getRedirectPath, isPublicRoute } from '@/config/routes';
import { getStoredAdminSession } from '@/config/permissions';
import { getPosStaffSession } from '@/config/posAuth';

export default function ProtectedRoute({ 
  children, 
  requiredRole, 
  requiredPermissions, 
  fallback 
}: ProtectedRouteProps) {
  const { user, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    // The POS terminal has its own login (a store cashier, not the owner) —
    // a valid cashier session is enough to use it, independent of whether
    // the owner is logged in on this device.
    if (pathname.startsWith('/seller/pos') && getPosStaffSession()) {
      return;
    }

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    // If it's a public route, allow access
    if (isPublicRoute(pathname)) {
      return;
    }

    const stored = getStoredAdminSession();
    const effectiveRole = (stored?.role ?? user?.role ?? '') as UserRole;
    const effectivePermissions = stored?.permissions ?? user?.permissions ?? [];

    // Check role-based access
    if (requiredRole && effectiveRole !== requiredRole) {
      router.push('/unauthorized');
      return;
    }

    // Check permission-based access
    if (requiredPermissions) {
      const hasAllPermissions = requiredPermissions.every((permission) =>
        effectivePermissions.includes(permission)
      );

      if (!hasAllPermissions) {
        router.push('/unauthorized');
        return;
      }
    }

    // Check route-based access (use effectiveRole from storage when context lags after login)
    if (
      effectiveRole &&
      !canAccessRoute(pathname, effectiveRole, effectivePermissions)
    ) {
      router.push('/unauthorized');
      return;
    }
  }, [loading, isAuthenticated, user, pathname, router, requiredRole, requiredPermissions]);

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // Show fallback if provided
  if (fallback) {
    return <>{fallback}</>;
  }

  // Show children if all checks pass
  return <>{children}</>;
}

// Role-specific route protectors
export function AdminRoute({ children }: { children: React.ReactNode }) {

  return <ProtectedRoute>{children}</ProtectedRoute>;
}

export function SellerRoute({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute requiredRole="SELLER">
      {children}
    </ProtectedRoute>
  );
}

// Permission-specific route protectors
export function RequirePermission({ 
  permission, 
  children 
}: { 
  permission: string; 
  children: React.ReactNode 
}) {
  return (
    <ProtectedRoute requiredPermissions={[permission]}>
      {children}
    </ProtectedRoute>
  );
}

export function RequirePermissions({ 
  permissions, 
  children 
}: { 
  permissions: string[]; 
  children: React.ReactNode 
}) {
  return (
    <ProtectedRoute requiredPermissions={permissions}>
      {children}
    </ProtectedRoute>
  );
} 