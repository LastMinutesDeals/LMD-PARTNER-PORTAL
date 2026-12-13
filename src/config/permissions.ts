import { Permission, RolePermissions } from '../types/auth';

// Define all available permissions
export const PERMISSIONS = {
  // Dashboard permissions
  DASHBOARD_VIEW: 'dashboard:view',
  DASHBOARD_ANALYTICS: 'dashboard:analytics',
  
  // Product permissions
  PRODUCTS_VIEW: 'products:view',
  PRODUCTS_CREATE: 'products:create',
  PRODUCTS_EDIT: 'products:edit',
  PRODUCTS_DELETE: 'products:delete',
  PRODUCTS_APPROVE: 'products:approve',
  
  // Variant permissions
  VARIANTS_VIEW: 'variants:view',
  VARIANTS_CREATE: 'variants:create',
  VARIANTS_EDIT: 'variants:edit',
  VARIANTS_DELETE: 'variants:delete',
  
  // Order permissions
  ORDERS_VIEW: 'orders:view',
  ORDERS_UPDATE: 'orders:update',
  ORDERS_CANCEL: 'orders:cancel',
  ORDERS_REFUND: 'orders:refund',
  
  // Customer permissions
  CUSTOMERS_VIEW: 'customers:view',
  CUSTOMERS_EDIT: 'customers:edit',
  CUSTOMERS_DELETE: 'customers:delete',
  
  // Vendor permissions
  VENDORS_VIEW: 'vendors:view',
  VENDORS_CREATE: 'vendors:create',
  VENDORS_EDIT: 'vendors:edit',
  VENDORS_DELETE: 'vendors:delete',
  VENDORS_APPROVE: 'vendors:approve',
  
  // Category permissions
  CATEGORIES_VIEW: 'categories:view',
  CATEGORIES_CREATE: 'categories:create',
  CATEGORIES_EDIT: 'categories:edit',
  CATEGORIES_DELETE: 'categories:delete',
  
  // V2 Category permissions (Multi-level hierarchy)
  CATEGORIES_V2_VIEW: 'categories:v2:view',
  CATEGORIES_V2_CREATE: 'categories:v2:create',
  CATEGORIES_V2_EDIT: 'categories:v2:edit',
  CATEGORIES_V2_DELETE: 'categories:v2:delete',
  CATEGORIES_V2_MANAGE: 'categories:v2:manage',
  CATEGORIES_V2_ANALYTICS: 'categories:v2:analytics',
  
  // V2 Product permissions
  PRODUCTS_V2_VIEW: 'products:v2:view',
  PRODUCTS_V2_CREATE: 'products:v2:create',
  PRODUCTS_V2_EDIT: 'products:v2:edit',
  PRODUCTS_V2_DELETE: 'products:v2:delete',
  
  // Ecom V2 Dashboard permissions
  ECOMV2_VIEW: 'ecomv2:view',
  ECOMV2_MANAGE: 'ecomv2:manage',
  
  // Analytics permissions
  ANALYTICS_VIEW: 'analytics:view',
  ANALYTICS_EXPORT: 'analytics:export',
  
  // Payout permissions
  PAYOUTS_VIEW: 'payouts:view',
  PAYOUTS_PROCESS: 'payouts:process',
  PAYOUTS_APPROVE: 'payouts:approve',
  
  // Settings permissions
  SETTINGS_VIEW: 'settings:view',
  SETTINGS_EDIT: 'settings:edit',
  
  // Document permissions
  DOCUMENTS_VIEW: 'documents:view',
  DOCUMENTS_UPLOAD: 'documents:upload',
  DOCUMENTS_APPROVE: 'documents:approve',
  
  // Store permissions
  STORE_VIEW: 'store:view',
  STORE_EDIT: 'store:edit',
  
  // Content/Media permissions
  CONTENT_VIEW: 'content:view',
  CONTENT_UPLOAD: 'content:upload',
  CONTENT_EDIT: 'content:edit',
  CONTENT_DELETE: 'content:delete',
  CONTENT_MANAGE: 'content:manage',
  
  // Advertising permissions
  ADVERTISING_VIEW: 'advertising:view',
  ADVERTISING_CREATE: 'advertising:create',
  ADVERTISING_EDIT: 'advertising:edit',
  ADVERTISING_DELETE: 'advertising:delete',
  
  // Wishlist permissions
  WISHLIST_VIEW: 'wishlist:view',
  WISHLIST_MANAGE: 'wishlist:manage',
  
  // Returns permissions
  RETURNS_VIEW: 'returns:view',
  RETURNS_CREATE: 'returns:create',
  RETURNS_UPDATE: 'returns:update',
  RETURNS_DELETE: 'returns:delete',
  RETURNS_APPROVE: 'returns:approve',
  RETURNS_PROCESS: 'returns:process',

  // Discount permissions
  DISCOUNTS_VIEW: 'discounts:view',
  DISCOUNTS_CREATE: 'discounts:create',
  DISCOUNTS_EDIT: 'discounts:edit',
  DISCOUNTS_DELETE: 'discounts:delete',
  DISCOUNTS_APPROVE: 'discounts:approve',
  DISCOUNTS_PROCESS: 'discounts:process',

  // Movies permissions
  MOVIES_VIEW: 'movies:view',
  MOVIES_CREATE: 'movies:create',
  MOVIES_EDIT: 'movies:edit',
  MOVIES_DELETE: 'movies:delete',
  MOVIES_APPROVE: 'movies:approve',
  MOVIES_PROCESS: 'movies:process',

  // Theaters permissions
  THEATERS_VIEW: 'theaters:view',
  THEATERS_CREATE: 'theaters:create',
  THEATERS_EDIT: 'theaters:edit',
  THEATERS_DELETE: 'theaters:delete',
  THEATERS_APPROVE: 'theaters:approve',

  // Restaurants permissions
  RESTAURANTS_VIEW: 'restaurants:view',
  RESTAURANTS_CREATE: 'restaurants:create',
  RESTAURANTS_EDIT: 'restaurants:edit',
  RESTAURANTS_DELETE: 'restaurants:delete', 
  RESTAURANTS_APPROVE: 'restaurants:approve',
  RESTAURANTS_LAYOUTS_VIEW: 'restaurants:layouts:view',
  RESTAURANTS_LAYOUTS_CREATE: 'restaurants:layouts:create',
  RESTAURANTS_LAYOUTS_EDIT: 'restaurants:layouts:edit',
  RESTAURANTS_LAYOUTS_DELETE: 'restaurants:layouts:delete',
  RESTAURANTS_LAYOUTS_APPROVE: 'restaurants:layouts:approve',
  RESTAURANTS_RESERVATIONS_VIEW: 'restaurants:reservations:view',

  // Brand permissions
  BRANDS_VIEW: 'brands:view',
  BRANDS_CREATE: 'brands:create',
  BRANDS_EDIT: 'brands:edit',
  BRANDS_DELETE: 'brands:delete',
  BRANDS_APPROVE: 'brands:approve',
  BRANDS_VERIFY: 'brands:verify',

  // Notification permissions
  NOTIFICATIONS_VIEW: 'notifications:view',
  NOTIFICATIONS_CREATE: 'notifications:create',
  NOTIFICATIONS_EDIT: 'notifications:edit',
  NOTIFICATIONS_DELETE: 'notifications:delete',
  NOTIFICATIONS_MANAGE: 'notifications:manage',


  // FCM Messaging permissions
  FCM_MESSAGING_VIEW: 'fcm-messaging:view',
  FCM_MESSAGING_CREATE: 'fcm-messaging:create',
  FCM_MESSAGING_EDIT: 'fcm-messaging:edit',
  FCM_MESSAGING_DELETE: 'fcm-messaging:delete',
  FCM_MESSAGING_MANAGE: 'fcm-messaging:manage',
  FCM_MESSAGING_SEND: 'fcm-messaging:send',
  FCM_MESSAGING_SCHEDULE: 'fcm-messaging:schedule',
  FCM_MESSAGING_CANCEL: 'fcm-messaging:cancel',
  FCM_MESSAGING_RESEND: 'fcm-messaging:resend',
  FCM_MESSAGING_VIEW_HISTORY: 'fcm-messaging:view-history',
  FCM_MESSAGING_VIEW_STATS: 'fcm-messaging:view-stats',
  FCM_MESSAGING_VIEW_TOPICS: 'fcm-messaging:view-topics',

  // Voucher permissions
  VOUCHERS_VIEW: 'vouchers:view',
  VOUCHERS_CREATE: 'vouchers:create',
  VOUCHERS_EDIT: 'vouchers:edit',
  VOUCHERS_DELETE: 'vouchers:delete',
  VOUCHERS_ANALYTICS: 'vouchers:analytics',
  VOUCHERS_SETTLEMENTS: 'vouchers:settlements',
  VOUCHERS_REDEEM: 'vouchers:redeem',
  
  // POS permissions
  POS_VIEW: 'pos:view',
  POS_CREATE_ORDER: 'pos:create:order',
} as const;

// Define permission objects
export const PERMISSION_OBJECTS: Permission[] = [
  { id: PERMISSIONS.DASHBOARD_VIEW, name: 'View Dashboard', description: 'Can view dashboard', resource: 'dashboard', action: 'view' },
  { id: PERMISSIONS.DASHBOARD_ANALYTICS, name: 'Dashboard Analytics', description: 'Can view dashboard analytics', resource: 'dashboard', action: 'analytics' },
  
  { id: PERMISSIONS.PRODUCTS_VIEW, name: 'View Products', description: 'Can view products', resource: 'products', action: 'view' },
  { id: PERMISSIONS.PRODUCTS_CREATE, name: 'Create Products', description: 'Can create products', resource: 'products', action: 'create' },
  { id: PERMISSIONS.PRODUCTS_EDIT, name: 'Edit Products', description: 'Can edit products', resource: 'products', action: 'edit' },
  { id: PERMISSIONS.PRODUCTS_DELETE, name: 'Delete Products', description: 'Can delete products', resource: 'products', action: 'delete' },
  { id: PERMISSIONS.PRODUCTS_APPROVE, name: 'Approve Products', description: 'Can approve products', resource: 'products', action: 'approve' },
  
  { id: PERMISSIONS.VARIANTS_VIEW, name: 'View Variants', description: 'Can view variants', resource: 'variants', action: 'view' },
  { id: PERMISSIONS.VARIANTS_CREATE, name: 'Create Variants', description: 'Can create variants', resource: 'variants', action: 'create' },
  { id: PERMISSIONS.VARIANTS_EDIT, name: 'Edit Variants', description: 'Can edit variants', resource: 'variants', action: 'edit' },
  { id: PERMISSIONS.VARIANTS_DELETE, name: 'Delete Variants', description: 'Can delete variants', resource: 'variants', action: 'delete' },
  
  { id: PERMISSIONS.ORDERS_VIEW, name: 'View Orders', description: 'Can view orders', resource: 'orders', action: 'view' },
  { id: PERMISSIONS.ORDERS_UPDATE, name: 'Update Orders', description: 'Can update orders', resource: 'orders', action: 'update' },
  { id: PERMISSIONS.ORDERS_CANCEL, name: 'Cancel Orders', description: 'Can cancel orders', resource: 'orders', action: 'cancel' },
  { id: PERMISSIONS.ORDERS_REFUND, name: 'Refund Orders', description: 'Can refund orders', resource: 'orders', action: 'refund' },
  
  { id: PERMISSIONS.CUSTOMERS_VIEW, name: 'View Customers', description: 'Can view customers', resource: 'customers', action: 'view' },
  { id: PERMISSIONS.CUSTOMERS_EDIT, name: 'Edit Customers', description: 'Can edit customers', resource: 'customers', action: 'edit' },
  { id: PERMISSIONS.CUSTOMERS_DELETE, name: 'Delete Customers', description: 'Can delete customers', resource: 'customers', action: 'delete' },
  
  { id: PERMISSIONS.VENDORS_VIEW, name: 'View Vendors', description: 'Can view vendors', resource: 'vendors', action: 'view' },
  { id: PERMISSIONS.VENDORS_CREATE, name: 'Create Vendors', description: 'Can create vendors', resource: 'vendors', action: 'create' },
  { id: PERMISSIONS.VENDORS_EDIT, name: 'Edit Vendors', description: 'Can edit vendors', resource: 'vendors', action: 'edit' },
  { id: PERMISSIONS.VENDORS_DELETE, name: 'Delete Vendors', description: 'Can delete vendors', resource: 'vendors', action: 'delete' },
  { id: PERMISSIONS.VENDORS_APPROVE, name: 'Approve Vendors', description: 'Can approve vendors', resource: 'vendors', action: 'approve' },
  
  { id: PERMISSIONS.CATEGORIES_VIEW, name: 'View Categories', description: 'Can view categories', resource: 'categories', action: 'view' },
  { id: PERMISSIONS.CATEGORIES_CREATE, name: 'Create Categories', description: 'Can create categories', resource: 'categories', action: 'create' },
  { id: PERMISSIONS.CATEGORIES_EDIT, name: 'Edit Categories', description: 'Can edit categories', resource: 'categories', action: 'edit' },
  { id: PERMISSIONS.CATEGORIES_DELETE, name: 'Delete Categories', description: 'Can delete categories', resource: 'categories', action: 'delete' },
  
  // V2 Category permissions
  { id: PERMISSIONS.CATEGORIES_V2_VIEW, name: 'View V2 Categories', description: 'Can view multi-level categories', resource: 'categories:v2', action: 'view' },
  { id: PERMISSIONS.CATEGORIES_V2_CREATE, name: 'Create V2 Categories', description: 'Can create multi-level categories', resource: 'categories:v2', action: 'create' },
  { id: PERMISSIONS.CATEGORIES_V2_EDIT, name: 'Edit V2 Categories', description: 'Can edit multi-level categories', resource: 'categories:v2', action: 'edit' },
  { id: PERMISSIONS.CATEGORIES_V2_DELETE, name: 'Delete V2 Categories', description: 'Can delete multi-level categories', resource: 'categories:v2', action: 'delete' },
  { id: PERMISSIONS.CATEGORIES_V2_MANAGE, name: 'Manage V2 Categories', description: 'Can manage multi-level category hierarchy', resource: 'categories:v2', action: 'manage' },
  { id: PERMISSIONS.CATEGORIES_V2_ANALYTICS, name: 'V2 Category Analytics', description: 'Can view V2 category analytics', resource: 'categories:v2', action: 'analytics' },
  
  // V2 Product permissions
  { id: PERMISSIONS.PRODUCTS_V2_VIEW, name: 'View V2 Products', description: 'Can view products with V2 categories', resource: 'products:v2', action: 'view' },
  { id: PERMISSIONS.PRODUCTS_V2_CREATE, name: 'Create V2 Products', description: 'Can create products with V2 categories', resource: 'products:v2', action: 'create' },
  { id: PERMISSIONS.PRODUCTS_V2_EDIT, name: 'Edit V2 Products', description: 'Can edit products with V2 categories', resource: 'products:v2', action: 'edit' },
  { id: PERMISSIONS.PRODUCTS_V2_DELETE, name: 'Delete V2 Products', description: 'Can delete products with V2 categories', resource: 'products:v2', action: 'delete' },
  
  // Ecom V2 Dashboard permissions
  { id: PERMISSIONS.ECOMV2_VIEW, name: 'View Ecom V2 Dashboard', description: 'Can access the Ecom V2.0 dashboard', resource: 'ecomv2', action: 'view' },
  { id: PERMISSIONS.ECOMV2_MANAGE, name: 'Manage Ecom V2', description: 'Can manage Ecom V2.0 system', resource: 'ecomv2', action: 'manage' },
  
  { id: PERMISSIONS.ANALYTICS_VIEW, name: 'View Analytics', description: 'Can view analytics', resource: 'analytics', action: 'view' },
  { id: PERMISSIONS.ANALYTICS_EXPORT, name: 'Export Analytics', description: 'Can export analytics', resource: 'analytics', action: 'export' },
  
  { id: PERMISSIONS.PAYOUTS_VIEW, name: 'View Payouts', description: 'Can view payouts', resource: 'payouts', action: 'view' },
  { id: PERMISSIONS.PAYOUTS_PROCESS, name: 'Process Payouts', description: 'Can process payouts', resource: 'payouts', action: 'process' },
  { id: PERMISSIONS.PAYOUTS_APPROVE, name: 'Approve Payouts', description: 'Can approve payouts', resource: 'payouts', action: 'approve' },
  
  { id: PERMISSIONS.SETTINGS_VIEW, name: 'View Settings', description: 'Can view settings', resource: 'settings', action: 'view' },
  { id: PERMISSIONS.SETTINGS_EDIT, name: 'Edit Settings', description: 'Can edit settings', resource: 'settings', action: 'edit' },
  
  { id: PERMISSIONS.DOCUMENTS_VIEW, name: 'View Documents', description: 'Can view documents', resource: 'documents', action: 'view' },
  { id: PERMISSIONS.DOCUMENTS_UPLOAD, name: 'Upload Documents', description: 'Can upload documents', resource: 'documents', action: 'upload' },
  { id: PERMISSIONS.DOCUMENTS_APPROVE, name: 'Approve Documents', description: 'Can approve documents', resource: 'documents', action: 'approve' },
  
  { id: PERMISSIONS.STORE_VIEW, name: 'View Store', description: 'Can view store', resource: 'store', action: 'view' },
  { id: PERMISSIONS.STORE_EDIT, name: 'Edit Store', description: 'Can edit store', resource: 'store', action: 'edit' },
  
  { id: PERMISSIONS.CONTENT_VIEW, name: 'View Content', description: 'Can view content gallery', resource: 'content', action: 'view' },
  { id: PERMISSIONS.CONTENT_UPLOAD, name: 'Upload Content', description: 'Can upload files to content gallery', resource: 'content', action: 'upload' },
  { id: PERMISSIONS.CONTENT_EDIT, name: 'Edit Content', description: 'Can edit content files', resource: 'content', action: 'edit' },
  { id: PERMISSIONS.CONTENT_DELETE, name: 'Delete Content', description: 'Can delete content files', resource: 'content', action: 'delete' },
  { id: PERMISSIONS.CONTENT_MANAGE, name: 'Manage Content', description: 'Can manage content gallery', resource: 'content', action: 'manage' },
  
  { id: PERMISSIONS.ADVERTISING_VIEW, name: 'View Advertising', description: 'Can view advertising', resource: 'advertising', action: 'view' },
  { id: PERMISSIONS.ADVERTISING_CREATE, name: 'Create Advertising', description: 'Can create advertising', resource: 'advertising', action: 'create' },
  { id: PERMISSIONS.ADVERTISING_EDIT, name: 'Edit Advertising', description: 'Can edit advertising', resource: 'advertising', action: 'edit' },
  { id: PERMISSIONS.ADVERTISING_DELETE, name: 'Delete Advertising', description: 'Can delete advertising', resource: 'advertising', action: 'delete' },
  
  { id: PERMISSIONS.WISHLIST_VIEW, name: 'View Wishlist', description: 'Can view wishlist', resource: 'wishlist', action: 'view' },
  { id: PERMISSIONS.WISHLIST_MANAGE, name: 'Manage Wishlist', description: 'Can manage wishlist', resource: 'wishlist', action: 'manage' },
  
  { id: PERMISSIONS.RETURNS_VIEW, name: 'View Returns', description: 'Can view returns', resource: 'returns', action: 'view' },
  { id: PERMISSIONS.RETURNS_CREATE, name: 'Create Returns', description: 'Can create returns', resource: 'returns', action: 'create' },
  { id: PERMISSIONS.RETURNS_UPDATE, name: 'Update Returns', description: 'Can update returns', resource: 'returns', action: 'update' },
  { id: PERMISSIONS.RETURNS_DELETE, name: 'Delete Returns', description: 'Can delete returns', resource: 'returns', action: 'delete' },
  { id: PERMISSIONS.RETURNS_APPROVE, name: 'Approve Returns', description: 'Can approve returns', resource: 'returns', action: 'approve' },
  { id: PERMISSIONS.RETURNS_PROCESS, name: 'Process Returns', description: 'Can process returns', resource: 'returns', action: 'process' },

  // Discount permissions
  { id: PERMISSIONS.DISCOUNTS_VIEW, name: 'View Discounts', description: 'Can view discounts', resource: 'discounts', action: 'view' },
  { id: PERMISSIONS.DISCOUNTS_CREATE, name: 'Create Discounts', description: 'Can create discounts', resource: 'discounts', action: 'create' },
  { id: PERMISSIONS.DISCOUNTS_EDIT, name: 'Edit Discounts', description: 'Can edit discounts', resource: 'discounts', action: 'edit' },
  { id: PERMISSIONS.DISCOUNTS_DELETE, name: 'Delete Discounts', description: 'Can delete discounts', resource: 'discounts', action: 'delete' },
  { id: PERMISSIONS.DISCOUNTS_APPROVE, name: 'Approve Discounts', description: 'Can approve discounts', resource: 'discounts', action: 'approve' },
  { id: PERMISSIONS.DISCOUNTS_PROCESS, name: 'Process Discounts', description: 'Can process discounts', resource: 'discounts', action: 'process' },

  // Movies permissions
  { id: PERMISSIONS.MOVIES_VIEW, name: 'View Movies', description: 'Can view movies', resource: 'movies', action: 'view' },
  { id: PERMISSIONS.MOVIES_CREATE, name: 'Create Movies', description: 'Can create movies', resource: 'movies', action: 'create' },
  { id: PERMISSIONS.MOVIES_EDIT, name: 'Edit Movies', description: 'Can edit movies', resource: 'movies', action: 'edit' },
  { id: PERMISSIONS.MOVIES_DELETE, name: 'Delete Movies', description: 'Can delete movies', resource: 'movies', action: 'delete' },
  { id: PERMISSIONS.MOVIES_APPROVE, name: 'Approve Movies', description: 'Can approve movies', resource: 'movies', action: 'approve' },
  { id: PERMISSIONS.MOVIES_PROCESS, name: 'Process Movies', description: 'Can process movies', resource: 'movies', action: 'process' },

  // Theaters permissions
  { id: PERMISSIONS.THEATERS_VIEW, name: 'View Theaters', description: 'Can view theaters', resource: 'theaters', action: 'view' },
  { id: PERMISSIONS.THEATERS_CREATE, name: 'Create Theaters', description: 'Can create theaters', resource: 'theaters', action: 'create' },
  { id: PERMISSIONS.THEATERS_EDIT, name: 'Edit Theaters', description: 'Can edit theaters', resource: 'theaters', action: 'edit' },
  { id: PERMISSIONS.THEATERS_DELETE, name: 'Delete Theaters', description: 'Can delete theaters', resource: 'theaters', action: 'delete' },
  { id: PERMISSIONS.THEATERS_APPROVE, name: 'Approve Theaters', description: 'Can approve theaters', resource: 'theaters', action: 'approve' },

  // Restaurants permissions
  { id: PERMISSIONS.RESTAURANTS_VIEW, name: 'View Restaurants', description: 'Can view restaurants', resource: 'restaurants', action: 'view' },
  { id: PERMISSIONS.RESTAURANTS_CREATE, name: 'Create Restaurants', description: 'Can create restaurants', resource: 'restaurants', action: 'create' },
  { id: PERMISSIONS.RESTAURANTS_EDIT, name: 'Edit Restaurants', description: 'Can edit restaurants', resource: 'restaurants', action: 'edit' },
  { id: PERMISSIONS.RESTAURANTS_DELETE, name: 'Delete Restaurants', description: 'Can delete restaurants', resource: 'restaurants', action: 'delete' },
  { id: PERMISSIONS.RESTAURANTS_APPROVE, name: 'Approve Restaurants', description: 'Can approve restaurants', resource: 'restaurants', action: 'approve' }, 

  // Brand permissions
  { id: PERMISSIONS.BRANDS_VIEW, name: 'View Brands', description: 'Can view brands', resource: 'brands', action: 'view' },
  { id: PERMISSIONS.BRANDS_CREATE, name: 'Create Brands', description: 'Can create brands', resource: 'brands', action: 'create' },
  { id: PERMISSIONS.BRANDS_EDIT, name: 'Edit Brands', description: 'Can edit brands', resource: 'brands', action: 'edit' },
  { id: PERMISSIONS.BRANDS_DELETE, name: 'Delete Brands', description: 'Can delete brands', resource: 'brands', action: 'delete' },
  { id: PERMISSIONS.BRANDS_APPROVE, name: 'Approve Brands', description: 'Can approve brands', resource: 'brands', action: 'approve' },
  { id: PERMISSIONS.BRANDS_VERIFY, name: 'Verify Brands', description: 'Can verify brands', resource: 'brands', action: 'verify' },

  // Notification permissions
  { id: PERMISSIONS.NOTIFICATIONS_VIEW, name: 'View Notifications', description: 'Can view notifications', resource: 'notifications', action: 'view' },
  { id: PERMISSIONS.NOTIFICATIONS_CREATE, name: 'Create Notifications', description: 'Can create notifications', resource: 'notifications', action: 'create' },
  { id: PERMISSIONS.NOTIFICATIONS_EDIT, name: 'Edit Notifications', description: 'Can edit notifications', resource: 'notifications', action: 'edit' },
  { id: PERMISSIONS.NOTIFICATIONS_DELETE, name: 'Delete Notifications', description: 'Can delete notifications', resource: 'notifications', action: 'delete' },
  { id: PERMISSIONS.NOTIFICATIONS_MANAGE, name: 'Manage Notifications', description: 'Can manage notifications', resource: 'notifications', action: 'manage' },

  // FCM Messaging permissions
  { id: PERMISSIONS.FCM_MESSAGING_VIEW, name: 'View FCM Messaging', description: 'Can view FCM messaging', resource: 'fcm-messaging', action: 'view' },
  { id: PERMISSIONS.FCM_MESSAGING_CREATE, name: 'Create FCM Messaging', description: 'Can create FCM messaging', resource: 'fcm-messaging', action: 'create' },
  { id: PERMISSIONS.FCM_MESSAGING_EDIT, name: 'Edit FCM Messaging', description: 'Can edit FCM messaging', resource: 'fcm-messaging', action: 'edit' },
  { id: PERMISSIONS.FCM_MESSAGING_DELETE, name: 'Delete FCM Messaging', description: 'Can delete FCM messaging', resource: 'fcm-messaging', action: 'delete' },
  { id: PERMISSIONS.FCM_MESSAGING_MANAGE, name: 'Manage FCM Messaging', description: 'Can manage FCM messaging', resource: 'fcm-messaging', action: 'manage' },
  { id: PERMISSIONS.FCM_MESSAGING_SEND, name: 'Send FCM Messaging', description: 'Can send FCM push notifications', resource: 'fcm-messaging', action: 'send' },
  { id: PERMISSIONS.FCM_MESSAGING_SCHEDULE, name: 'Schedule FCM Messaging', description: 'Can schedule FCM messaging', resource: 'fcm-messaging', action: 'schedule' },
  { id: PERMISSIONS.FCM_MESSAGING_CANCEL, name: 'Cancel FCM Messaging', description: 'Can cancel FCM messaging', resource: 'fcm-messaging', action: 'cancel' },
  { id: PERMISSIONS.FCM_MESSAGING_RESEND, name: 'Resend FCM Messaging', description: 'Can resend FCM messaging', resource: 'fcm-messaging', action: 'resend' },
  { id: PERMISSIONS.FCM_MESSAGING_VIEW_HISTORY, name: 'View FCM History', description: 'Can view FCM messaging history', resource: 'fcm-messaging', action: 'view-history' },
  { id: PERMISSIONS.FCM_MESSAGING_VIEW_STATS, name: 'View FCM Stats', description: 'Can view FCM statistics', resource: 'fcm-messaging', action: 'view-stats' },
  { id: PERMISSIONS.FCM_MESSAGING_VIEW_TOPICS, name: 'View FCM Topics', description: 'Can view FCM topics', resource: 'fcm-messaging', action: 'view-topics' },

  // Voucher permissions
  { id: PERMISSIONS.VOUCHERS_VIEW, name: 'View Vouchers', description: 'Can view vouchers', resource: 'vouchers', action: 'view' },
  { id: PERMISSIONS.VOUCHERS_CREATE, name: 'Create Vouchers', description: 'Can create vouchers', resource: 'vouchers', action: 'create' },
  { id: PERMISSIONS.VOUCHERS_EDIT, name: 'Edit Vouchers', description: 'Can edit vouchers', resource: 'vouchers', action: 'edit' },
  { id: PERMISSIONS.VOUCHERS_DELETE, name: 'Delete Vouchers', description: 'Can delete vouchers', resource: 'vouchers', action: 'delete' },
  { id: PERMISSIONS.VOUCHERS_ANALYTICS, name: 'Voucher Analytics', description: 'Can view voucher analytics', resource: 'vouchers', action: 'analytics' },
  { id: PERMISSIONS.VOUCHERS_SETTLEMENTS, name: 'Voucher Settlements', description: 'Can manage voucher settlements', resource: 'vouchers', action: 'settlements' },
  { id: PERMISSIONS.VOUCHERS_REDEEM, name: 'Redeem Vouchers', description: 'Can redeem vouchers at POS', resource: 'vouchers', action: 'redeem' },

  // POS permissions
  { id: PERMISSIONS.POS_VIEW, name: 'View POS', description: 'Can access POS system', resource: 'pos', action: 'view' },
  { id: PERMISSIONS.POS_CREATE_ORDER, name: 'Create POS Order', description: 'Can create orders via POS', resource: 'pos', action: 'create:order' },
];

// Define role-based permissions
export const ROLE_PERMISSIONS: RolePermissions = {
  // Full admin: everything
  ADMIN: [
    ...PERMISSION_OBJECTS,
  ],

  // Manager: everything EXCEPT dashboards & global analytics
  MANAGER: PERMISSION_OBJECTS.filter((p) => {
    const blocked: string[] = [
      PERMISSIONS.DASHBOARD_VIEW,
      PERMISSIONS.DASHBOARD_ANALYTICS,
      PERMISSIONS.ANALYTICS_VIEW,
      PERMISSIONS.ANALYTICS_EXPORT,
    ];
    return !blocked.includes(p.id as string);
  }),

  SELLER: [
    // Dashboard
    { id: PERMISSIONS.DASHBOARD_VIEW, name: 'View Dashboard', description: 'Can view dashboard', resource: 'dashboard', action: 'view' },
    { id: PERMISSIONS.DASHBOARD_ANALYTICS, name: 'Dashboard Analytics', description: 'Can view dashboard analytics', resource: 'dashboard', action: 'analytics' },
    
    // Products (own products only)
    { id: PERMISSIONS.PRODUCTS_VIEW, name: 'View Products', description: 'Can view products', resource: 'products', action: 'view' },
    { id: PERMISSIONS.PRODUCTS_CREATE, name: 'Create Products', description: 'Can create products', resource: 'products', action: 'create' },
    { id: PERMISSIONS.PRODUCTS_EDIT, name: 'Edit Products', description: 'Can edit products', resource: 'products', action: 'edit' },
    { id: PERMISSIONS.PRODUCTS_DELETE, name: 'Delete Products', description: 'Can delete products', resource: 'products', action: 'delete' },
    
    // Variants (own variants only)
    { id: PERMISSIONS.VARIANTS_VIEW, name: 'View Variants', description: 'Can view variants', resource: 'variants', action: 'view' },
    { id: PERMISSIONS.VARIANTS_CREATE, name: 'Create Variants', description: 'Can create variants', resource: 'variants', action: 'create' },
    { id: PERMISSIONS.VARIANTS_EDIT, name: 'Edit Variants', description: 'Can edit variants', resource: 'variants', action: 'edit' },
    { id: PERMISSIONS.VARIANTS_DELETE, name: 'Delete Variants', description: 'Can delete variants', resource: 'variants', action: 'delete' },
    
    // Orders (own orders only)
    { id: PERMISSIONS.ORDERS_VIEW, name: 'View Orders', description: 'Can view orders', resource: 'orders', action: 'view' },
    { id: PERMISSIONS.ORDERS_UPDATE, name: 'Update Orders', description: 'Can update orders', resource: 'orders', action: 'update' },
    
    // Analytics (own analytics only)
    { id: PERMISSIONS.ANALYTICS_VIEW, name: 'View Analytics', description: 'Can view analytics', resource: 'analytics', action: 'view' },
    
    // Payouts (own payouts only)
    { id: PERMISSIONS.PAYOUTS_VIEW, name: 'View Payouts', description: 'Can view payouts', resource: 'payouts', action: 'view' },
    
    // Settings (own settings only)
    { id: PERMISSIONS.SETTINGS_VIEW, name: 'View Settings', description: 'Can view settings', resource: 'settings', action: 'view' },
    { id: PERMISSIONS.SETTINGS_EDIT, name: 'Edit Settings', description: 'Can edit settings', resource: 'settings', action: 'edit' },
    
    // Documents (own documents only)
    { id: PERMISSIONS.DOCUMENTS_VIEW, name: 'View Documents', description: 'Can view documents', resource: 'documents', action: 'view' },
    { id: PERMISSIONS.DOCUMENTS_UPLOAD, name: 'Upload Documents', description: 'Can upload documents', resource: 'documents', action: 'upload' },
    
    // Store (own store only)
    { id: PERMISSIONS.STORE_VIEW, name: 'View Store', description: 'Can view store', resource: 'store', action: 'view' },
    { id: PERMISSIONS.STORE_EDIT, name: 'Edit Store', description: 'Can edit store', resource: 'store', action: 'edit' },
    
    // Content/Media (own content only)
    { id: PERMISSIONS.CONTENT_VIEW, name: 'View Content', description: 'Can view content gallery', resource: 'content', action: 'view' },
    { id: PERMISSIONS.CONTENT_UPLOAD, name: 'Upload Content', description: 'Can upload files to content gallery', resource: 'content', action: 'upload' },
    { id: PERMISSIONS.CONTENT_EDIT, name: 'Edit Content', description: 'Can edit content files', resource: 'content', action: 'edit' },
    { id: PERMISSIONS.CONTENT_DELETE, name: 'Delete Content', description: 'Can delete content files', resource: 'content', action: 'delete' },
    { id: PERMISSIONS.CONTENT_MANAGE, name: 'Manage Content', description: 'Can manage content gallery', resource: 'content', action: 'manage' },
    
    // Returns (own returns only)
    { id: PERMISSIONS.RETURNS_VIEW, name: 'View Returns', description: 'Can view returns', resource: 'returns', action: 'view' },
    { id: PERMISSIONS.RETURNS_UPDATE, name: 'Update Returns', description: 'Can update returns', resource: 'returns', action: 'update' },
    { id: PERMISSIONS.RETURNS_PROCESS, name: 'Process Returns', description: 'Can process returns', resource: 'returns', action: 'process' },

    // Discounts (own discounts only)
    { id: PERMISSIONS.DISCOUNTS_VIEW, name: 'View Discounts', description: 'Can view discounts', resource: 'discounts', action: 'view' },
    { id: PERMISSIONS.DISCOUNTS_CREATE, name: 'Create Discounts', description: 'Can create discounts', resource: 'discounts', action: 'create' },
    { id: PERMISSIONS.DISCOUNTS_EDIT, name: 'Edit Discounts', description: 'Can edit discounts', resource: 'discounts', action: 'edit' },
    { id: PERMISSIONS.DISCOUNTS_DELETE, name: 'Delete Discounts', description: 'Can delete discounts', resource: 'discounts', action: 'delete' },
    { id: PERMISSIONS.DISCOUNTS_APPROVE, name: 'Approve Discounts', description: 'Can approve discounts', resource: 'discounts', action: 'approve' },
    { id: PERMISSIONS.DISCOUNTS_PROCESS, name: 'Process Discounts', description: 'Can process discounts', resource: 'discounts', action: 'process' },

    // Movies (own movies only)
    { id: PERMISSIONS.MOVIES_VIEW, name: 'View Movies', description: 'Can view movies', resource: 'movies', action: 'view' },
    { id: PERMISSIONS.MOVIES_CREATE, name: 'Create Movies', description: 'Can create movies', resource: 'movies', action: 'create' },
    { id: PERMISSIONS.MOVIES_EDIT, name: 'Edit Movies', description: 'Can edit movies', resource: 'movies', action: 'edit' },
    { id: PERMISSIONS.MOVIES_DELETE, name: 'Delete Movies', description: 'Can delete movies', resource: 'movies', action: 'delete' },
    { id: PERMISSIONS.MOVIES_APPROVE, name: 'Approve Movies', description: 'Can approve movies', resource: 'movies', action: 'approve' },
    { id: PERMISSIONS.MOVIES_PROCESS, name: 'Process Movies', description: 'Can process movies', resource: 'movies', action: 'process' },

    // Theaters (own theaters only)
    { id: PERMISSIONS.THEATERS_VIEW, name: 'View Theaters', description: 'Can view theaters', resource: 'theaters', action: 'view' },
    { id: PERMISSIONS.THEATERS_CREATE, name: 'Create Theaters', description: 'Can create theaters', resource: 'theaters', action: 'create' },
    { id: PERMISSIONS.THEATERS_EDIT, name: 'Edit Theaters', description: 'Can edit theaters', resource: 'theaters', action: 'edit' },
    { id: PERMISSIONS.THEATERS_DELETE, name: 'Delete Theaters', description: 'Can delete theaters', resource: 'theaters', action: 'delete' },
    { id: PERMISSIONS.THEATERS_APPROVE, name: 'Approve Theaters', description: 'Can approve theaters', resource: 'theaters', action: 'approve' },

    // Restaurants (own restaurants only)
    { id: PERMISSIONS.RESTAURANTS_VIEW, name: 'View Restaurants', description: 'Can view restaurants', resource: 'restaurants', action: 'view' },
    { id: PERMISSIONS.RESTAURANTS_CREATE, name: 'Create Restaurants', description: 'Can create restaurants', resource: 'restaurants', action: 'create' },
    { id: PERMISSIONS.RESTAURANTS_EDIT, name: 'Edit Restaurants', description: 'Can edit restaurants', resource: 'restaurants', action: 'edit' },
    { id: PERMISSIONS.RESTAURANTS_DELETE, name: 'Delete Restaurants', description: 'Can delete restaurants', resource: 'restaurants', action: 'delete' },
    { id: PERMISSIONS.RESTAURANTS_APPROVE, name: 'Approve Restaurants', description: 'Can approve restaurants',  resource: 'restaurants', action: 'approve' }, 

    // Brands (can create brands, but admin approval required)
    { id: PERMISSIONS.BRANDS_VIEW, name: 'View Brands', description: 'Can view brands', resource: 'brands', action: 'view' },
    { id: PERMISSIONS.BRANDS_CREATE, name: 'Create Brands', description: 'Can create brands', resource: 'brands', action: 'create' },

    // FCM Messaging permissions
    { id: PERMISSIONS.FCM_MESSAGING_VIEW, name: 'View FCM Messaging', description: 'Can view FCM messaging', resource: 'fcm-messaging', action: 'view' },
    { id: PERMISSIONS.FCM_MESSAGING_CREATE, name: 'Create FCM Messaging', description: 'Can create FCM messaging', resource: 'fcm-messaging', action: 'create' },
    { id: PERMISSIONS.FCM_MESSAGING_EDIT, name: 'Edit FCM Messaging', description: 'Can edit FCM messaging', resource: 'fcm-messaging', action: 'edit' },
    { id: PERMISSIONS.FCM_MESSAGING_DELETE, name: 'Delete FCM Messaging', description: 'Can delete FCM messaging', resource: 'fcm-messaging', action: 'delete' },
    { id: PERMISSIONS.FCM_MESSAGING_MANAGE, name: 'Manage FCM Messaging', description: 'Can manage FCM messaging', resource: 'fcm-messaging', action: 'manage' },

    // Voucher permissions
    { id: PERMISSIONS.VOUCHERS_VIEW, name: 'View Vouchers', description: 'Can view vouchers', resource: 'vouchers', action: 'view' },
    { id: PERMISSIONS.VOUCHERS_REDEEM, name: 'Redeem Vouchers', description: 'Can redeem vouchers at POS', resource: 'vouchers', action: 'redeem' },
    
    // POS permissions
    { id: PERMISSIONS.POS_VIEW, name: 'View POS', description: 'Can access POS system', resource: 'pos', action: 'view' },
    { id: PERMISSIONS.POS_CREATE_ORDER, name: 'Create POS Order', description: 'Can create orders via POS', resource: 'pos', action: 'create:order' },
    
    // V2 Category permissions (sellers can manage their own categories)
    { id: PERMISSIONS.CATEGORIES_V2_VIEW, name: 'View V2 Categories', description: 'Can view multi-level categories', resource: 'categories:v2', action: 'view' },
    { id: PERMISSIONS.CATEGORIES_V2_CREATE, name: 'Create V2 Categories', description: 'Can create multi-level categories', resource: 'categories:v2', action: 'create' },
    { id: PERMISSIONS.CATEGORIES_V2_EDIT, name: 'Edit V2 Categories', description: 'Can edit multi-level categories', resource: 'categories:v2', action: 'edit' },
    { id: PERMISSIONS.CATEGORIES_V2_ANALYTICS, name: 'V2 Category Analytics', description: 'Can view V2 category analytics', resource: 'categories:v2', action: 'analytics' },
    
    // V2 Product permissions (sellers can manage their own products)
    { id: PERMISSIONS.PRODUCTS_V2_VIEW, name: 'View V2 Products', description: 'Can view products with V2 categories', resource: 'products:v2', action: 'view' },
    { id: PERMISSIONS.PRODUCTS_V2_CREATE, name: 'Create V2 Products', description: 'Can create products with V2 categories', resource: 'products:v2', action: 'create' },
    { id: PERMISSIONS.PRODUCTS_V2_EDIT, name: 'Edit V2 Products', description: 'Can edit products with V2 categories', resource: 'products:v2', action: 'edit' },
    { id: PERMISSIONS.PRODUCTS_V2_DELETE, name: 'Delete V2 Products', description: 'Can delete products with V2 categories', resource: 'products:v2', action: 'delete' },
    
    // Ecom V2 Dashboard permissions
    { id: PERMISSIONS.ECOMV2_VIEW, name: 'View Ecom V2 Dashboard', description: 'Can access the Ecom V2.0 dashboard', resource: 'ecomv2', action: 'view' },
  ]
};

// Helper functions
export const getPermissionsForRole = (role: string): string[] => {
  return ROLE_PERMISSIONS[role as keyof RolePermissions]?.map(p => p.id) || [];
};

const STORED_ROLES = new Set(['ADMIN', 'MANAGER', 'SELLER']);

/**
 * Read the current admin session from localStorage (sync).
 * Use for route-guards when React context may lag one frame after login().
 * Verifies admin_user.token matches admin_token; normalizes role casing.
 */
export const getStoredAdminSession = (): { role: string; permissions: string[] } | null => {
  if (typeof window === 'undefined') return null;
  try {
    const tok = localStorage.getItem('admin_token');
    const raw = localStorage.getItem('admin_user');
    if (!tok || !raw) return null;
    const u = JSON.parse(raw) as { role?: string; token?: string; permissions?: string[] };
    if (String(u?.token ?? '').trim() !== tok) return null;
    const roleNorm = String(u?.role ?? '')
      .trim()
      .toUpperCase();
    if (!STORED_ROLES.has(roleNorm)) return null;
    // Prefer the backend-fetched grant (AuthContext persists it on admin_user.permissions
    // once /permissions/me resolves); fall back to the static table before that lands.
    const permissions = Array.isArray(u.permissions) ? u.permissions : getPermissionsForRole(roleNorm);
    return { role: roleNorm, permissions };
  } catch {
    return null;
  }
};

export const hasPermission = (userPermissions: string[], requiredPermission: string): boolean => {
  return userPermissions.includes(requiredPermission);
};

export const canAccess = (userPermissions: string[], resource: string, action: string): boolean => {
  const permission = `${resource}:${action}`;
  return hasPermission(userPermissions, permission);
}; 