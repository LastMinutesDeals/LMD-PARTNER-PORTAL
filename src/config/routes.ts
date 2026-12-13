import { RouteConfig, MiddlewareConfig } from '../types/auth';

// Define route configurations
export const ROUTE_CONFIGS: RouteConfig[] = [
  // Admin routes
  // Dashboard & top-level analytics: ADMIN only
  { path: '/dashboard', roles: ['ADMIN'], permissions: ['dashboard:view'] },
  { path: '/analytics', roles: ['ADMIN'], permissions: ['analytics:view'] },
  { path: '/discounts/analytics', roles: ['ADMIN'], permissions: ['discounts:view'] },
  { path: '/vouchers/analytics', roles: ['ADMIN'], permissions: ['vouchers:analytics'] },
  { path: '/roles', roles: ['ADMIN'] },
  { path: '/staff', roles: ['ADMIN'] },
  { path: '/audit-log', roles: ['ADMIN'] },
  { path: '/partner-applications', roles: ['ADMIN'] },
  { path: '/city-requests', roles: ['ADMIN'] },

  // All other admin pages: ADMIN + MANAGER
  { path: '/products', roles: ['ADMIN', 'MANAGER'], permissions: ['products:view'] },
  { path: '/products/variants', roles: ['ADMIN', 'MANAGER'], permissions: ['variants:view'] },
  { path: '/orders', roles: ['ADMIN', 'MANAGER'], permissions: ['orders:view'] },
  { path: '/ratehawk-hotels', roles: ['ADMIN', 'MANAGER'] },
  { path: '/hotelbeds-hotels', roles: ['ADMIN', 'MANAGER'] },
  { path: '/nuitee-hotels', roles: ['ADMIN', 'MANAGER'] },
  { path: '/fxport-hotels', roles: ['ADMIN', 'MANAGER'] },
  { path: '/duffel-hotels', roles: ['ADMIN', 'MANAGER'] },
  { path: '/customers', roles: ['ADMIN', 'MANAGER'], permissions: ['customers:view'] },
  { path: '/vendors', roles: ['ADMIN', 'MANAGER'], permissions: ['vendors:view'] },
  { path: '/categories', roles: ['ADMIN', 'MANAGER'], permissions: ['categories:view'] },
  { path: '/subcategories', roles: ['ADMIN', 'MANAGER'], permissions: ['categories:view'] },
  { path: '/brands', roles: ['ADMIN', 'MANAGER'], permissions: ['brands:view'] },
  { path: '/brands/create', roles: ['ADMIN', 'MANAGER'], permissions: ['brands:create'] },
  { path: '/brands/edit', roles: ['ADMIN', 'MANAGER'], permissions: ['brands:edit'] },
  { path: '/brands/verify', roles: ['ADMIN', 'MANAGER'], permissions: ['brands:verify'] },
  { path: '/movies', roles: ['ADMIN', 'MANAGER'], permissions: ['products:view'] },
  { path: '/payouts', roles: ['ADMIN', 'MANAGER'], permissions: ['payouts:view'] },
  { path: '/settings', roles: ['ADMIN', 'MANAGER'], permissions: ['settings:view'] },
  { path: '/advertising', roles: ['ADMIN', 'MANAGER'], permissions: ['advertising:view'] },
  { path: '/wishlist', roles: ['ADMIN', 'MANAGER'], permissions: ['wishlist:view'] },
  { path: '/notifications', roles: ['ADMIN', 'MANAGER'], permissions: ['notifications:view'] },
  { path: '/fcm-messaging', roles: ['ADMIN', 'MANAGER'], permissions: ['fcm-messaging:view'] },
  { path: '/generate', roles: ['ADMIN', 'MANAGER'], permissions: ['settings:view'] },
  { path: '/discounts', roles: ['ADMIN', 'MANAGER'], permissions: ['discounts:view'] },
  { path: '/vouchers/create', roles: ['ADMIN', 'MANAGER'], permissions: ['vouchers:create'] },
  { path: '/vouchers/settlements', roles: ['ADMIN', 'MANAGER'], permissions: ['vouchers:settlements'] },
  { path: '/vouchers/', roles: ['ADMIN', 'MANAGER'], permissions: ['vouchers:view'] },
  { path: '/vouchers/analytics', roles: ['ADMIN', 'MANAGER'], permissions: 
    ['vouchers:analytics'] },
  { path: '/vouchers', roles: ['ADMIN', 'MANAGER'], permissions: ['vouchers:view'] },
  { path: '/vouchers/unlocked', roles: ['ADMIN', 'MANAGER'], permissions: ['vouchers:view'] },
  { path: '/vouchers/unlocked', roles: ['ADMIN', 'MANAGER'], permissions: 
    ['vouchers:view'] },
  
  // Seller routes
  { path: '/seller/promotions', roles: ['SELLER'], permissions: ['products:view'] },
  { path: '/seller/deals/inventory', roles: ['SELLER'], permissions: ['products:view'] },
  { path: '/seller/dashboard', roles: ['SELLER'], permissions: ['dashboard:view'] },
  { path: '/seller/products', roles: ['SELLER'], permissions: ['products:view'] },
  { path: '/seller/products/bulk-upload', roles: ['SELLER'], permissions: ['products:view'] },
  { path: '/seller/variants', roles: ['SELLER'], permissions: ['variants:view'] },
  { path: '/seller/content', roles: ['SELLER'], permissions: ['content:view'] },
  { path: '/seller/orders', roles: ['SELLER'], permissions: ['orders:view'] },
  { path: '/seller/pos', roles: ['SELLER'], permissions: ['pos:view'] },
  { path: '/seller/staff', roles: ['SELLER'], permissions: ['pos:view'] },
  { path: '/seller/analytics', roles: ['SELLER'], permissions: ['analytics:view'] },
  { path: '/seller/payouts', roles: ['SELLER'], permissions: ['payouts:view'] },
  { path: '/seller/settings', roles: ['SELLER'], permissions: ['settings:view'] },
  { path: '/seller/documents', roles: ['SELLER'], permissions: ['documents:view'] },
  { path: '/seller/store', roles: ['SELLER'], permissions: ['store:view'] },
  { path: '/seller/returns', roles: ['SELLER'] },
  { path: '/seller/vouchers', roles: ['SELLER'], permissions: ['vouchers:redeem'] },
  { path: '/seller/vouchers/redemptions', roles: ['SELLER'], permissions: ['vouchers:redeem'] },
  { path: '/seller/vouchers/available', roles: ['SELLER'], permissions: ['vouchers:redeem'] },
  { path: '/seller/vouchers/settlements', roles: ['SELLER'], permissions: ['vouchers:redeem'] },
  { path: '/seller/ecomv2', roles: ['SELLER'], permissions: ['ecomv2:view', 'categories:v2:view'] },

  // Seller Movies module routes
  { path: '/seller/movies', roles: ['SELLER'] },
  { path: '/seller/movies/theaters', roles: ['SELLER'] },
  { path: '/seller/movies/showtimes', roles: ['SELLER'] },
  { path: '/seller/movies/bookings', roles: ['SELLER'] },
  { path: '/seller/movies/analytics', roles: ['SELLER'] },

  // Seller Restaurants module routes
{ path: '/seller/restaurants', roles: ['SELLER'], permissions: ['restaurants:view'] },
{ path: '/seller/restaurants/layouts', roles: ['SELLER'], permissions: ['restaurants:view'] },
{ path: '/seller/restaurants/dashboard', roles: ['SELLER'], permissions: ['restaurants:view'] },
{ path: '/seller/restaurants/manage/:id', roles: ['SELLER'], permissions: ['restaurants:edit'] },


];

// Define middleware configuration
export const MIDDLEWARE_CONFIG: MiddlewareConfig = {
  publicRoutes: [
    '/login',
    '/unauthorized',
    '/accept-invite',
    '/pos-login',
    '/api/auth/login',
    '/api/auth/register',
  ],
  authRoutes: [
    '/login',
    '/register',
  ],
  protectedRoutes: ROUTE_CONFIGS,
};

// Helper functions
export const isPublicRoute = (pathname: string): boolean => {
  if (pathname === "/") return true;
  if ((pathname === "/partner-with-us" || pathname === "/partner-with-us/login")) return true;
  return MIDDLEWARE_CONFIG.publicRoutes.some(route => 
    pathname.startsWith(route) || pathname === route
  );
};

export const isAuthRoute = (pathname: string): boolean => {
  return MIDDLEWARE_CONFIG.authRoutes.some(route => 
    pathname.startsWith(route) || pathname === route
  );
};

export const getRouteConfig = (pathname: string): RouteConfig | undefined => {
  return MIDDLEWARE_CONFIG.protectedRoutes.find(route => 
    pathname.startsWith(route.path) || pathname === route.path
  );
};

export const canAccessRoute = (
  pathname: string, 
  userRole: string, 
  userPermissions: string[]
): boolean => {
  const routeConfig = getRouteConfig(pathname);
  
  if (!routeConfig) {
    return false;
  }
  
  // Check if user has required role
  if (!routeConfig.roles.includes(userRole as any)) {
    return false;
  }
  
  // Check if user has required permissions
  if (routeConfig.permissions) {
    return routeConfig.permissions.every(permission => 
      userPermissions.includes(permission)
    );
  }
  
  return true;
};

export const getRedirectPath = (userRole: string): string => {
  switch (userRole) {
    case 'ADMIN':
      return '/unauthorized';
    case 'MANAGER':
      return '/unauthorized';
    case 'SELLER':
      return '/seller/dashboard';
    default:
      return '/login';
  }
}; 