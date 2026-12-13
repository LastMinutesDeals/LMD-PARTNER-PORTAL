'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { User, UserRole, AuthContextType } from '@/types/auth';
import { getPermissionsForRole, hasPermission, canAccess } from '@/config/permissions';
import { API_CONFIG, buildApiUrl } from '@/config/api';

/** Legacy key from older impersonation flow — cleared on login. */
const LEGACY_IMPERSONATION_KEY = 'lmd_admin_impersonation';

/** Align with backend ROLES / lmd-admin UserRole — fixes mixed-case DB values. */
function normalizeRoleForSession(role: unknown): UserRole | null {
  const r = String(role ?? '')
    .trim()
    .toUpperCase();
  if (r === 'ADMIN' || r === 'MANAGER' || r === 'SELLER') return r;
  return null;
}

/**
 * Source of truth for a role's permissions is now the backend
 * (Permission/Role/RolePermission collections, seeded from this same list —
 * see Lmd_user/scripts/seedPermissions.js). Falls back to the static table
 * only if the request fails, so a network blip doesn't lock an admin out.
 */
async function fetchPermissions(authToken: string): Promise<string[] | null> {
  try {
    const response = await fetch(buildApiUrl(API_CONFIG.ENDPOINTS.PERMISSIONS.ME), {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data?.data?.permissions ?? null;
  } catch {
    return null;
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedToken = localStorage.getItem('admin_token');
    const storedUser = localStorage.getItem('admin_user');

    const init = async () => {
      if (storedToken && storedUser) {
        try {
          const userData = JSON.parse(storedUser) as User;
          const normalizedRole = normalizeRoleForSession(userData.role);
          if (!normalizedRole) {
            localStorage.removeItem('admin_token');
            localStorage.removeItem('admin_user');
          } else {
            const permissions =
              (await fetchPermissions(storedToken)) ?? getPermissionsForRole(normalizedRole);
            const userWithLatestPermissions = {
              ...userData,
              role: normalizedRole,
              permissions,
            };

            setToken(storedToken);
            setUser(userWithLatestPermissions);
            localStorage.setItem('admin_user', JSON.stringify(userWithLatestPermissions));
          }
        } catch (error) {
          console.error('Error parsing stored user data:', error);
          localStorage.removeItem('admin_token');
          localStorage.removeItem('admin_user');
        }
      }

      setLoading(false);
    };

    void init();
  }, []);

  /** Replaces the current session (admin or seller) with the given user — same storage as normal login. */
  const login = (userData: User) => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('seller_token');
      localStorage.removeItem('seller_user');
      sessionStorage.removeItem(LEGACY_IMPERSONATION_KEY);
    }

    const tokenStr = String(userData.token ?? '').trim();
    const normalizedRole =
      normalizeRoleForSession(userData.role) ??
      (userData.vendor_store_id ? 'SELLER' : 'ADMIN');
    const rolePermissions = getPermissionsForRole(normalizedRole);
    const vendorStoreId = userData.vendor_store_id
      ? String(userData.vendor_store_id)
      : undefined;
    const userWithPermissions: User = {
      ...userData,
      _id: String(userData._id ?? ''),
      token: tokenStr,
      role: normalizedRole,
      vendor_store_id: vendorStoreId,
      phone: userData.phone ?? '',
      lastLoginAt: userData.lastLoginAt
        ? String(userData.lastLoginAt)
        : '',
      permissions: rolePermissions,
    };

    if (vendorStoreId) {
      localStorage.setItem('seller_store_id', vendorStoreId);
    } else {
      localStorage.removeItem('seller_store_id');
    }

    // Persist first so route guards (AuthMiddleware / ProtectedRoute) that read localStorage
    // see the new token/role immediately; React state may commit one frame later.
    localStorage.setItem('admin_token', tokenStr);
    localStorage.setItem('admin_user', JSON.stringify(userWithPermissions));
    setToken(tokenStr);
    setUser(userWithPermissions);

    // Static-table permissions above are just the fast path so redirect-on-login
    // isn't blocked on a network round trip; swap in the backend's real grant
    // as soon as it resolves.
    void fetchPermissions(tokenStr).then((permissions) => {
      if (!permissions) return;
      setUser((current) => {
        if (!current || current.token !== tokenStr) return current;
        const updated = { ...current, permissions };
        localStorage.setItem('admin_user', JSON.stringify(updated));
        return updated;
      });
    });
  };

  const logout = () => {
    setUser(null);
    setToken(null);

    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(LEGACY_IMPERSONATION_KEY);
    }

    console.log('logout');
    const clearClientCookies = () => {
      if (typeof document === 'undefined') return;

      document.cookie.split(';').forEach((c) => {
        const eqPos = c.indexOf('=');
        const name = eqPos > -1 ? c.substr(0, eqPos).trim() : c.trim();

        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;`;
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=${window.location.hostname};`;
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;domain=.${window.location.hostname};`;
      });
    };

    const adminToken = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
    const sellerToken = typeof window !== 'undefined' ? localStorage.getItem('seller_token') : null;
    const tokenForLogout = adminToken || sellerToken;

    clearClientCookies();
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    localStorage.removeItem('seller_token');
    localStorage.removeItem('seller_user');

    localStorage.removeItem('seller_store_id');
    localStorage.removeItem('seller_staff_id');

    void fetch(buildApiUrl(API_CONFIG.ENDPOINTS.AUTH.LOGOUT), {
      method: 'POST',
      credentials: 'include',
      headers: tokenForLogout ? { Authorization: `Bearer ${tokenForLogout}` } : undefined,
    }).catch(() => {});

    router.push('/login');
  };

  const hasPermissionCheck = (permission: string): boolean => {
    if (!user || !user.permissions) return false;
    return hasPermission(user.permissions, permission);
  };

  const hasRoleCheck = (role: UserRole): boolean => {
    return user?.role === role;
  };

  const canAccessCheck = (resource: string, action: string): boolean => {
    if (!user || !user.permissions) return false;
    return canAccess(user.permissions, resource, action);
  };

  const refreshPermissions = () => {
    if (!user || !token) return;
    void fetchPermissions(token).then((permissions) => {
      const userWithLatestPermissions = {
        ...user,
        permissions: permissions ?? getPermissionsForRole(user.role),
      };
      setUser(userWithLatestPermissions);
      localStorage.setItem('admin_user', JSON.stringify(userWithLatestPermissions));
    });
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!token && !!user,
    loading,
    hasPermission: hasPermissionCheck,
    hasRole: hasRoleCheck,
    canAccess: canAccessCheck,
    isAdmin: user?.role === 'ADMIN',
    isSeller: user?.role === 'SELLER',
    refreshPermissions,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
