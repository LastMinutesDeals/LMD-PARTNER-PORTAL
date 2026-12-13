export type UserRole = 'ADMIN' | 'MANAGER' | 'SELLER';

export interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  userName: string;
  phone: string;
  loginMethod: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  role: UserRole;
  lastLoginAt: string;
  token: string;
  vendor_store_id?: string; // For sellers
  vendor_store_info?: {
    vendor_id?: string;
    store_name?: string;
    status?: string;
  };
  permissions?: string[];
}

export interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
}

export interface RolePermissions {
  ADMIN: Permission[];
  MANAGER: Permission[];
  SELLER: Permission[];
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (userData: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  loading: boolean;
  hasPermission: (permission: string) => boolean;
  hasRole: (role: UserRole) => boolean;
  canAccess: (resource: string, action: string) => boolean;
  isAdmin: boolean;
  isSeller: boolean;
  refreshPermissions: () => void;
}

export interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  requiredPermissions?: string[];
  fallback?: React.ReactNode;
}

export interface RouteConfig {
  path: string;
  roles: UserRole[];
  permissions?: string[];
  redirectTo?: string;
}

export interface MiddlewareConfig {
  publicRoutes: string[];
  authRoutes: string[];
  protectedRoutes: RouteConfig[];
} 