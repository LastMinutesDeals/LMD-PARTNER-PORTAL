// API Configuration for Admin Dashboard
export const API_CONFIG = {
  // Base URL for the backend API.
  // We use an empty string so requests go to the same origin (Next.js server)
  // and then get proxied via rewrites in next.config.ts.
  BASE_URL: '',

  // API endpoints
  ENDPOINTS: {
    // Retail module endpoints
    RETAIL: {
      ALL_CATEGORIES: '/lmd/api/v1/retail/admin/categories',
      ALL_SUBCATEGORIES: '/lmd/api/v1/retail/admin/subcategories',
      CATEGORIES: '/lmd/api/v1/retail/categories',
      SUBCATEGORIES: (categoryId: string) => `/lmd/api/v1/retail/categories/${categoryId}/subcategories`,
      // V2 Category System (Multi-Level)
      CATEGORIES_V2: {
        BASE: '/lmd/api/v1/retail/categories/v2',
        ALL: '/lmd/api/v1/retail/categories/v2',
        BY_ID: (id: string) => `/lmd/api/v1/retail/categories/v2/${id}`,
        CREATE: '/lmd/api/v1/retail/categories/v2/admin/create',
        UPDATE: (id: string) => `/lmd/api/v1/retail/categories/v2/admin/${id}`,
        DELETE: (id: string) => `/lmd/api/v1/retail/categories/v2/admin/${id}`,
        PRODUCTS: (id: string) => `/lmd/api/v1/retail/categories/v2/${id}/products`,
        ATTRIBUTES: (id: string) => `/lmd/api/v1/retail/categories/v2/${id}/attributes`,
        SEARCH: '/lmd/api/v1/retail/categories/v2/search/all',
        SEED: '/lmd/api/v1/retail/categories/v2/seed-public',
        REORDER: '/lmd/api/v1/retail/categories/v2/admin/reorder',
        BULK: '/lmd/api/v1/retail/categories/v2/admin/bulk',
        DUPLICATE: (id: string) => `/lmd/api/v1/retail/categories/v2/admin/${id}/duplicate`,
        SYSTEM_COMPARISON: '/lmd/api/v1/retail/categories/v2/admin/system/comparison',
      },
      PRODUCTS: '/lmd/api/v1/retail/products',
      VENDORS_ADMIN: '/lmd/api/v1/retail/vendor/admin', // Admin endpoint for all vendors
      ADMIN_PRODUCTS: '/lmd/api/v1/retail/admin/products', // Reverted to original pattern
      PRODUCTS_BY_VENDOR: (vendorStoreId: string) => `/lmd/api/v1/retail/products/vendor/${vendorStoreId}`,
      // PRODUCT_VARIANTS: '/lmd/api/v1/retail/product-variants', // DEPRECATED: Use nested routes instead
      PRODUCT_VARIANTS_BY_PRODUCT: (productId: string) => `/lmd/api/v1/retail/products/${productId}/variants`,
      VENDOR_VARIANTS: '/lmd/api/v1/retail/variants/vendor',
      VENDORS: '/lmd/api/v1/retail/vendor/public',
      VENDOR_PROFILE: '/lmd/api/v1/retail/vendor/profile',
      VENDOR_STORES: '/lmd/api/v1/retail/vendor/public',
      VENDOR_STORES_ADMIN: '/lmd/api/v1/retail/vendor/admin',
      VENDOR_IMAGES: (vendorId: string) => `/lmd/api/v1/retail/vendor/images/${vendorId}`,
      VENDOR_IMAGE_UPLOAD_URL: (vendorId: string) => `/lmd/api/v1/retail/vendor/images/${vendorId}/upload-url`,
      VENDOR_IMAGE_UPDATE: (vendorId: string) => `/lmd/api/v1/retail/vendor/images/${vendorId}/images`,
      VENDOR_IMAGE_DELETE: (vendorId: string) => `/lmd/api/v1/retail/vendor/images/${vendorId}/delete`,
      VENDOR_CAROUSEL_REORDER: (vendorId: string) => `/lmd/api/v1/retail/vendor/images/${vendorId}/carousel/reorder`,
      BRANDS: '/lmd/api/v1/retail/brands',
      VENDOR_BRANDS: '/lmd/api/v1/retail/brands/vendor/brands',
      ORDERS: '/lmd/api/v1/retail/orders',
      SELLER_ORDERS: '/lmd/api/v1/retail/orders/vendor/orders',
      SELLER_ORDER_STATS: '/lmd/api/v1/retail/orders/vendor/stats',
      SELLER_ORDER_BY_ID: (orderId: string) => `/lmd/api/v1/retail/orders/vendor/${orderId}`,
      SELLER_ORDER_STATUS: (orderId: string) => `/lmd/api/v1/retail/orders/${orderId}/status`,
      SELLER_VENDOR_ORDER_STATUS: (orderId: string) => `/lmd/api/v1/retail/orders/${orderId}/vendor-status`,
      SELLER_ORDER_ITEM_STATUS: (orderItemId: string) => `/lmd/api/v1/retail/orders/items/${orderItemId}/status`,
      SELLER_ENQUIRY_RESPONSE: (orderId: string) => `/lmd/api/v1/retail/orders/${orderId}/enquiry-response`,
      SELLER_ENQUIRY_PAYMENT: (orderId: string) => `/lmd/api/v1/retail/orders/${orderId}/enquiry-payment`,
      SELLER_BULK_ORDER_ITEM_STATUS: '/lmd/api/v1/retail/orders/items/bulk-status',
      CUSTOMERS: '/lmd/api/v1/auth/admin/customers',
      WISHLIST: {
        ADMIN: '/lmd/api/v1/retail/wishlist/admin',
        ADMIN_STATS: '/lmd/api/v1/retail/wishlist/admin/statistics',
        ADMIN_BY_ID: (id: string) => `/lmd/api/v1/retail/wishlist/admin/${id}`,
        ADMIN_STATUS: (id: string) => `/lmd/api/v1/retail/wishlist/admin/${id}/status`,
        ADMIN_PRIORITY: (id: string) => `/lmd/api/v1/retail/wishlist/admin/${id}/priority`,
        ADMIN_MOVE_TO_CART: (id: string) => `/lmd/api/v1/retail/wishlist/admin/${id}/move-to-cart`,
        ADMIN_BULK: '/lmd/api/v1/retail/wishlist/admin/bulk',
        ADMIN_ANALYTICS: '/lmd/api/v1/retail/wishlist/admin/analytics',
      },
      // Payout endpoints
      PAYOUTS: {
        STATISTICS: '/lmd/api/v1/retail/payouts/admin/statistics',
        REQUESTS: '/lmd/api/v1/retail/payouts/admin/requests',
        ALL_PAYOUTS: '/lmd/api/v1/retail/payouts/admin',
        REQUEST_BY_ID: (id: string) => `/lmd/api/v1/retail/payouts/admin/requests/${id}`,
        REVIEW_REQUEST: (id: string) => `/lmd/api/v1/retail/payouts/admin/requests/${id}/review`,
        PROCESS_PAYOUT: '/lmd/api/v1/retail/payouts/admin/process',
        PAYOUT_BY_ID: (id: string) => `/lmd/api/v1/retail/payouts/admin/${id}`,
        EXPORT_DATA: '/lmd/api/v1/retail/payouts/admin/export',
        UNPAID_ORDERS: (vendorStoreId: string) => `/lmd/api/v1/retail/payouts/unpaid-orders/${vendorStoreId}`,
        UNPAID_ORDERS_COUNT: (vendorStoreId: string) => `/lmd/api/v1/retail/payouts/unpaid-orders/${vendorStoreId}/count`,
      },
      // Return endpoints
      RETURNS: {
        // Customer endpoints
        CUSTOMER_CREATE: '/lmd/api/v1/retail/returns/customer/create',
        CUSTOMER_HISTORY: '/lmd/api/v1/retail/returns/customer/history',
        CUSTOMER_DETAILS: (returnId: string) => `/lmd/api/v1/retail/returns/customer/${returnId}`,
        CUSTOMER_CANCEL: (returnId: string) => `/lmd/api/v1/retail/returns/customer/${returnId}/cancel`,
        CUSTOMER_ADD_IMAGE: (returnItemId: string) => `/lmd/api/v1/retail/returns/customer/return-item/${returnItemId}/images`,

        // Vendor endpoints
        VENDOR_REQUESTS: '/lmd/api/v1/retail/returns/vendor/requests',
        VENDOR_DETAILS: (returnId: string) => `/lmd/api/v1/retail/returns/vendor/${returnId}`,
        VENDOR_UPDATE_STATUS: (returnId: string) => `/lmd/api/v1/retail/returns/vendor/${returnId}/status`,
        VENDOR_UPDATE_ITEM_STATUS: (returnItemId: string) => `/lmd/api/v1/retail/returns/vendor/return-item/${returnItemId}/status`,
        VENDOR_STATISTICS: '/lmd/api/v1/retail/returns/vendor/statistics',

        // Admin endpoints
        ADMIN_ALL: '/lmd/api/v1/retail/returns/admin/all',
        ADMIN_DETAILS: (returnId: string) => `/lmd/api/v1/retail/returns/admin/${returnId}`,
        ADMIN_UPDATE_STATUS: (returnId: string) => `/lmd/api/v1/retail/returns/admin/${returnId}/status`,
        ADMIN_UPDATE_ITEM_STATUS: (returnItemId: string) => `/lmd/api/v1/retail/returns/admin/return-item/${returnItemId}/status`,
        ADMIN_COMPLETE: (returnId: string) => `/lmd/api/v1/retail/returns/admin/${returnId}/complete`,
        ADMIN_STATISTICS: '/lmd/api/v1/retail/returns/admin/statistics',
        ADMIN_RETURN_ITEMS: '/lmd/api/v1/retail/returns/admin/return-items',
        ADMIN_CREATE_ITEM: '/lmd/api/v1/retail/returns/admin/return-item',
      },
      // Advertising endpoints
      ADVERTISING: {
        BANNERS: '/lmd/api/v1/retail/advertising/banners',
        CAROUSELS: '/lmd/api/v1/retail/advertising/carousels',
        UPLOAD_URL: '/lmd/api/v1/retail/advertising/upload-url',
        ANALYTICS: '/lmd/api/v1/retail/advertising/analytics',
        BANNER_BY_ID: (id: string) => `/lmd/api/v1/retail/advertising/banners/${id}`,
        CAROUSEL_BY_ID: (id: string) => `/lmd/api/v1/retail/advertising/carousels/${id}`,
        BANNERS_BY_PAGE: (pageType: string) => `/lmd/api/v1/retail/advertising/banners/page/${pageType}`,
        CAROUSELS_BY_PAGE: (pageType: string) => `/lmd/api/v1/retail/advertising/carousels/page/${pageType}`,
        SEASONAL_CONTENT: '/lmd/api/v1/retail/advertising/seasonal',
        VENDOR_PROMOTIONS: '/lmd/api/v1/retail/advertising/vendor-promotions',
        INCREMENT_VIEW: (id: string) => `/lmd/api/v1/retail/advertising/banners/${id}/view`,
        INCREMENT_CLICK: (id: string) => `/lmd/api/v1/retail/advertising/banners/${id}/click`,
      },
      // Notification endpoints
      NOTIFICATIONS: {
        ADMIN: '/lmd/api/v1/retail/notifications/admin',
        PERSONAL: '/lmd/api/v1/retail/notifications/personal',
        PUBLIC: '/lmd/api/v1/retail/notifications/public',
        STATS: '/lmd/api/v1/retail/notifications/admin/stats',
        CREATE: '/lmd/api/v1/retail/notifications/admin/create',
        BULK: '/lmd/api/v1/retail/notifications/admin/bulk',
        MARK_READ: (id: string) => `/lmd/api/v1/retail/notifications/admin/${id}/read`,
        MARK_ALL_READ: '/lmd/api/v1/retail/notifications/admin/mark-all-read',
        ARCHIVE: (id: string) => `/lmd/api/v1/retail/notifications/admin/${id}/archive`,
        DELETE: (id: string) => `/lmd/api/v1/retail/notifications/admin/${id}`,
        CREATE_PUBLIC: '/lmd/api/v1/retail/notifications/admin/public',
      },
      // Email endpoints
      EMAIL: {
        SEND: '/lmd/api/v1/email/send',
        SEND_WITH_NOTIFICATION: '/lmd/api/v1/email/send-with-notification',
        TEMPLATES: '/lmd/api/v1/email/templates',
        STATUS: (id: string) => `/lmd/api/v1/email/status/${id}`,
        BREVO: {
          SEND: '/lmd/api/v1/email/brevo/send',
          TEMPLATES: '/lmd/api/v1/email/brevo/templates',
          CONTACTS: '/lmd/api/v1/email/brevo/contacts',
        },
      },
      // Voucher endpoints
      VOUCHERS: {
        // Admin endpoints
        ADMIN: {
          LIST: '/lmd/api/v1/retail/admin/vouchers',
          UNLOCKED: '/lmd/api/v1/retail/admin/vouchers/unlocked',
          UNLOCKED_UPDATE: (id: string) => `/lmd/api/v1/retail/admin/vouchers/unlocked/${id}`,
          CREATE: '/lmd/api/v1/retail/admin/vouchers',
          BULK_CREATE: '/lmd/api/v1/retail/admin/vouchers/bulk',
          UPLOAD_URL: '/lmd/api/v1/retail/admin/vouchers/upload-url',
          BY_ID: (id: string) => `/lmd/api/v1/retail/admin/vouchers/${id}`,
          BY_CODE: (code: string) => `/lmd/api/v1/retail/admin/vouchers/code/${code}`,
          UPDATE: (id: string) => `/lmd/api/v1/retail/admin/vouchers/${id}`,
          DELETE: (id: string) => `/lmd/api/v1/retail/admin/vouchers/${id}`,
          PERMANENT_DELETE: (id: string) => `/lmd/api/v1/retail/admin/vouchers/${id}/permanent`,
          ACTIVATE: (id: string) => `/lmd/api/v1/retail/admin/vouchers/${id}/activate`,
          DEACTIVATE: (id: string) => `/lmd/api/v1/retail/admin/vouchers/${id}/deactivate`,
          ANALYTICS: {
            SUMMARY: '/lmd/api/v1/retail/admin/vouchers/analytics/summary',
            STORES: '/lmd/api/v1/retail/admin/vouchers/analytics/stores',
            BRANDS: '/lmd/api/v1/retail/admin/vouchers/analytics/brands',
            CTC: '/lmd/api/v1/retail/admin/vouchers/analytics/cost-to-company',
            FRAUD: '/lmd/api/v1/retail/admin/vouchers/analytics/fraud-detection',
            PERFORMANCE: '/lmd/api/v1/retail/admin/vouchers/analytics/performance',
          },
          SETTLEMENTS: {
            PENDING: '/lmd/api/v1/retail/admin/vouchers/settlements/pending',
            CALCULATE: '/lmd/api/v1/retail/admin/vouchers/settlements/calculate',
            PROCESS: (id: string) => `/lmd/api/v1/retail/admin/vouchers/settlements/${id}/process`,
            APPROVE: (id: string) => `/lmd/api/v1/retail/admin/vouchers/settlements/${id}/approve`,
            REPORT: '/lmd/api/v1/retail/admin/vouchers/settlements/report',
          },
        },
        // Store/POS endpoints
        STORE: {
          VALIDATE: '/lmd/api/v1/retail/vouchers/store/validate',
          REDEEM: '/lmd/api/v1/retail/vouchers/store/redeem',
          SCAN_QR: '/lmd/api/v1/retail/vouchers/store/scan-qr',
          REDEMPTIONS: '/lmd/api/v1/retail/vouchers/store/redemptions',
          TODAY: '/lmd/api/v1/retail/vouchers/store/redemptions/today',
          SUMMARY: '/lmd/api/v1/retail/vouchers/store/summary',
          AVAILABLE: '/lmd/api/v1/retail/vouchers/store/available',
          SETTLEMENTS: '/lmd/api/v1/retail/vouchers/store/settlements',
          SETTLEMENT_BY_ID: (id: string) => `/lmd/api/v1/retail/vouchers/store/settlements/${id}`,
          MONTHLY_SUMMARY: '/lmd/api/v1/retail/vouchers/store/settlements/monthly-summary',
        },
      },
    },
    // Movies payouts endpoints
    MOVIES: {
      PAYOUTS: {
        ADMIN: {
          REQUESTS: '/lmd/api/v1/movies/payouts/admin/requests',
          PAYOUTS: '/lmd/api/v1/movies/payouts/admin/payouts',
          REVIEW: (id: string) => `/lmd/api/v1/movies/payouts/admin/requests/${id}/review`,
          PROCESS: (id: string) => `/lmd/api/v1/movies/payouts/admin/requests/${id}/process`,
        },
        SELLER: {
          REQUESTS: '/lmd/api/v1/movies/payouts/seller/requests',
          PAYOUTS: '/lmd/api/v1/movies/payouts/seller/payouts',
          CREATE_REQUEST: '/lmd/api/v1/movies/payouts/seller/requests',
        },
      },
      ANALYTICS: {
        EXECUTIVE: '/lmd/api/v1/movies/analytics/executive',
        MARKETING: '/lmd/api/v1/movies/analytics/marketing',
        OPERATIONS: '/lmd/api/v1/movies/analytics/operations',
        THEATRE_PARTNER: '/lmd/api/v1/movies/analytics/theatre-partner',
        ENGAGEMENT: '/lmd/api/v1/movies/analytics/engagement',
        BOOKINGS: '/lmd/api/v1/movies/analytics/bookings',
        MOVIE_PERFORMANCE: '/lmd/api/v1/movies/analytics/movie-performance',
        CAMPAIGNS: '/lmd/api/v1/movies/analytics/campaigns',
        PERSONALIZATION: '/lmd/api/v1/movies/analytics/personalization',
      },
    },
    // Restaurants module endpoints
    RESTAURANTS: {
      SELLER: {
        MY_RESTAURANTS: '/lmd/api/v1/restaurants/restaurants/seller/mine',
        DASHBOARD: '/lmd/api/v1/restaurants/reservations/seller/dashboard',
      },
      RESTAURANTS: {
        CREATE: '/lmd/api/v1/restaurants/restaurants',
        BY_ID: (id: string) => `/lmd/api/v1/restaurants/restaurants/${id}`,
        UPDATE: (id: string) => `/lmd/api/v1/restaurants/restaurants/${id}`,
        DELETE: (id: string) => `/lmd/api/v1/restaurants/restaurants/${id}`,
      },
      IMAGES: {
        UPLOAD_URL: '/lmd/api/v1/restaurants/restaurants/upload-url',
        BATCH_UPLOAD_URL: '/lmd/api/v1/restaurants/restaurants/upload-urls/batch',
        UPDATE: (id: string) => `/lmd/api/v1/restaurants/restaurants/${id}/images`,
        DELETE: (id: string) => `/lmd/api/v1/restaurants/restaurants/${id}/images`,
      },
      AMENITIES: {
        UPDATE: (id: string) => `/lmd/api/v1/restaurants/restaurants/${id}/amenities`,
      },
      LAYOUTS: {
        BY_RESTAURANT: (restaurantId: string) => `/lmd/api/v1/restaurants/layouts/restaurant/${restaurantId}`,
        CREATE: '/lmd/api/v1/restaurants/layouts',
        BY_ID: (id: string) => `/lmd/api/v1/restaurants/layouts/${id}`,
      },
      RESERVATIONS: {
        AVAILABILITY: (restaurantId: string) => `/lmd/api/v1/restaurants/reservations/restaurant/${restaurantId}/availability`,
      },
    },

    // Auth endpoints
    AUTH: {
      LOGIN: '/lmd/api/v1/auth/customer/login',
      LOGOUT: '/lmd/api/v1/auth/customer/logout',
      REFRESH: '/lmd/api/v1/auth/refresh',
      PROFILE: '/lmd/api/v1/auth/profile',
      IMPERSONATE_VENDOR: '/lmd/api/v1/auth/admin/impersonate/vendor',
    },

    // RBAC endpoints
    PERMISSIONS: {
      ME: '/lmd/api/v1/permissions/me',
      ALL: '/lmd/api/v1/permissions',
      ROLES: '/lmd/api/v1/permissions/roles',
      ROLE_PERMISSIONS: (roleId: string) => `/lmd/api/v1/permissions/roles/${roleId}`,
    },

    // Platform staff (ADMIN/MANAGER accounts) endpoints
    STAFF: {
      LIST: '/lmd/api/v1/staff',
      INVITE: '/lmd/api/v1/staff/invite',
      ROLE: (id: string) => `/lmd/api/v1/staff/${id}/role`,
      STATUS: (id: string) => `/lmd/api/v1/staff/${id}/status`,
      PASSWORD: (id: string) => `/lmd/api/v1/staff/${id}/password`,
      DELETE: (id: string) => `/lmd/api/v1/staff/${id}`,
    },

    AUDIT_LOGS: '/lmd/api/v1/audit-logs',

    // Ratehawk hotels module (admin management)
    HOTELS: {
      ADMIN_HOTELS: '/lmd/api/v1/hotels/admin/ratehawk/hotels',
      ADMIN_HOTEL_COUNTRIES: '/lmd/api/v1/hotels/admin/ratehawk/hotels/countries',
      ADMIN_HOTEL_DETAIL: (hid: string | number) => `/lmd/api/v1/hotels/admin/ratehawk/hotels/${hid}`,
      ADMIN_HOTEL_STATUS: (hid: string | number) => `/lmd/api/v1/hotels/admin/ratehawk/hotels/${hid}/status`,
      ADMIN_DUMPS: '/lmd/api/v1/hotels/admin/ratehawk/dumps',
      ADMIN_BOOKINGS: '/lmd/api/v1/hotels/admin/ratehawk/bookings',
      ADMIN_BOOKING_DETAIL: (id: string) => `/lmd/api/v1/hotels/admin/ratehawk/bookings/${id}`,
      ADMIN_BOOKING_CANCEL: (id: string) => `/lmd/api/v1/hotels/admin/ratehawk/bookings/${id}/cancel`,
      TRIGGER_STATIC_DUMP: '/lmd/api/v1/hotels/etg/dump/static/dump',
      TRIGGER_INCREMENTAL_DUMP: '/lmd/api/v1/hotels/etg/dump/incremental/dump',
    },

    // Hotelbeds hotels module (admin management)
    HOTELBEDS: {
      ADMIN_HOTELS: '/lmd/api/v1/hotels/admin/hotelbeds/hotels',
      ADMIN_HOTEL_COUNTRIES: '/lmd/api/v1/hotels/admin/hotelbeds/hotels/countries',
      ADMIN_HOTEL_DETAIL: (hotelCode: string | number) => `/lmd/api/v1/hotels/admin/hotelbeds/hotels/${hotelCode}`,
      ADMIN_QUOTA: '/lmd/api/v1/hotels/admin/hotelbeds/quota',
      ADMIN_TRIGGER_SYNC: '/lmd/api/v1/hotels/admin/hotelbeds/sync',
      ADMIN_SYNC_HISTORY: '/lmd/api/v1/hotels/admin/hotelbeds/sync/history',
      ADMIN_TRIGGER_FACILITY_SYNC: '/lmd/api/v1/hotels/admin/hotelbeds/facility-types/sync',
      ADMIN_FACILITY_TYPE_COUNT: '/lmd/api/v1/hotels/admin/hotelbeds/facility-types/count',
      ADMIN_BOOKINGS: '/lmd/api/v1/hotels/admin/hotelbeds/bookings',
      ADMIN_BOOKING_DETAIL: (id: string) => `/lmd/api/v1/hotels/admin/hotelbeds/bookings/${id}`,
      ADMIN_BOOKING_CANCEL: (id: string) => `/lmd/api/v1/hotels/admin/hotelbeds/bookings/${id}/cancel`,
      ADMIN_BOOKING_VOUCHER: (id: string) => `/lmd/api/v1/hotels/admin/hotelbeds/bookings/${id}/voucher`,
      ADMIN_SYNC_RECONFIRMATIONS: '/lmd/api/v1/hotels/admin/hotelbeds/reconfirmations/sync',
    },

    // Nuitee (LiteAPI) hotels module (admin dashboard)
    NUITEE: {
      OVERVIEW: '/lmd/api/v1/hotels/admin/nuitee/overview',
      BOOKINGS: '/lmd/api/v1/hotels/admin/nuitee/bookings',
      BOOKING_DETAIL: (id: string) => `/lmd/api/v1/hotels/admin/nuitee/bookings/${id}`,
      BOOKING_SYNC: (id: string) => `/lmd/api/v1/hotels/admin/nuitee/bookings/${id}/sync`,
      BOOKING_CANCEL: (id: string) => `/lmd/api/v1/hotels/admin/nuitee/bookings/${id}/cancel`,
      SUPPLIER_BOOKINGS: '/lmd/api/v1/hotels/admin/nuitee/supplier-bookings',
    },

    // Duffel Stays hotels module (admin dashboard)
    DUFFEL: {
      OVERVIEW: '/lmd/api/v1/hotels/admin/duffel/overview',
      BOOKINGS: '/lmd/api/v1/hotels/admin/duffel/bookings',
      BOOKING_SYNC: (id: string) => `/lmd/api/v1/hotels/admin/duffel/bookings/${id}/sync`,
      BOOKING_CANCEL: (id: string) => `/lmd/api/v1/hotels/admin/duffel/bookings/${id}/cancel`,
      SUPPLIER_BOOKINGS: '/lmd/api/v1/hotels/admin/duffel/supplier-bookings',
    },

    // FX-Port hotels module (admin dashboard)
    FXPORT: {
      OVERVIEW: '/lmd/api/v1/hotels/admin/fxport/overview',
      CONNECTION: '/lmd/api/v1/hotels/admin/fxport/connection',
      BOOKINGS: '/lmd/api/v1/hotels/admin/fxport/bookings',
      BOOKING_DETAIL: (id: string) => `/lmd/api/v1/hotels/admin/fxport/bookings/${id}`,
      BOOKING_SYNC: (id: string) => `/lmd/api/v1/hotels/admin/fxport/bookings/${id}/sync`,
      BOOKING_CANCEL: (id: string) => `/lmd/api/v1/hotels/admin/fxport/bookings/${id}/cancel`,
      BOOKING_VOUCHER: (id: string) => `/lmd/api/v1/hotels/admin/fxport/bookings/${id}/voucher`,
      BOOKING_RECOVER: (id: string) => `/lmd/api/v1/hotels/admin/fxport/bookings/${id}/recover`,
      BOOKING_REFUND_SYNC: (id: string) => `/lmd/api/v1/hotels/admin/fxport/bookings/${id}/refund-sync`,
      SUPPLIER_BOOKINGS: '/lmd/api/v1/hotels/admin/fxport/supplier-bookings',
    },

    // Hotel supplier on/off toggle (Ratehawk / Hotelbeds), read by hotel search
    HOTEL_SOURCES: '/lmd/api/v1/hotels/admin/hotel-sources',

    // Admin endpoints
    ADMIN: {
      DASHBOARD: {
        STATS: '/lmd/api/v1/admin/dashboard/stats',
        ACTIVITIES: '/lmd/api/v1/admin/dashboard/activities',
        MONTHLY_REVENUE: '/lmd/api/v1/admin/dashboard/monthly-revenue',
        ANALYTICS: '/lmd/api/v1/admin/dashboard/analytics',
        QUICK_STATS: '/lmd/api/v1/admin/dashboard/quick-stats',
      },
      ANALYTICS: {
        COMPREHENSIVE: '/lmd/api/v1/admin/analytics/comprehensive',
        MONTHLY_PRODUCTS: '/lmd/api/v1/admin/analytics/monthly-products',
        MONTHLY_REVENUE: '/lmd/api/v1/admin/analytics/monthly-revenue',
        CUSTOMERS: '/lmd/api/v1/admin/analytics/customers',
        VENDORS: '/lmd/api/v1/admin/analytics/vendors',
        DOWNLOAD: {
          COMPREHENSIVE: '/lmd/api/v1/admin/analytics/download/comprehensive',
          MONTHLY_PRODUCTS: '/lmd/api/v1/admin/analytics/download/monthly-products',
          MONTHLY_REVENUE: '/lmd/api/v1/admin/analytics/download/monthly-revenue',
          CUSTOMERS: '/lmd/api/v1/admin/analytics/download/customers',
          VENDORS: '/lmd/api/v1/admin/analytics/download/vendors',
          ALL: '/lmd/api/v1/admin/analytics/download/all',
        },
      },
      SETTINGS: '/api/admin/settings',
    },
  },

  // S3 Configuration
  S3: {
    BUCKET_NAME: process.env.NEXT_PUBLIC_S3_BUCKET || 'lastminutessdeal',
    REGION: process.env.NEXT_PUBLIC_S3_REGION || 'ap-south-1',
  },

  // Upload configuration
  UPLOAD: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB for images (matches backend imageUploadService.js MAX_IMAGE_SIZE)
    MAX_VIDEO_FILE_SIZE: 100 * 1024 * 1024, // 100MB for videos

    ALLOWED_IMAGE_TYPES: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif', // converted to JPEG client-side before upload
      'image/gif',
      'image/svg+xml',
    ],

    ALLOWED_VIDEO_TYPES: [
      'video/mp4',
      'video/webm',
      'video/ogg',
      'video/quicktime',   // .mov
      'video/x-msvideo',   // .avi
      'video/mpeg',
      'video/x-matroska',  // .mkv
    ],

    ALLOWED_DOCUMENT_TYPES: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 10,
    MAX_PAGE_SIZE: 100,
  },

  // Request timeout
  TIMEOUT: 30000, // 30 seconds
};

// Helper function to build full API URLs
export const buildApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

// Helper function to get upload URL for different types
export const getUploadUrl = (type: 'categories' | 'subcategories' | 'products' | 'product-variants' | 'vendors'): string => {
  switch (type) {
    case 'categories':
      return buildApiUrl('/lmd/api/v1/retail/categories/upload-url');
    case 'subcategories':
      return buildApiUrl('/lmd/api/v1/retail/categories/:categoryId/subcategories/upload-url');
    case 'products':
      return buildApiUrl('/lmd/api/v1/retail/products/upload-url');
    case 'product-variants':
      return buildApiUrl('/lmd/api/v1/retail/products/:productId/variants/upload-url');
    case 'vendors':
      return buildApiUrl('/lmd/api/v1/retail/vendors/upload-url');
    default:
      return buildApiUrl('/lmd/api/v1/retail/categories/upload-url');
  }
};

// Helper function to construct S3 URLs
export const buildS3Url = (key: string): string => {
  if (!key) {
    throw new Error('S3 key is required');
  }

  const bucketName = API_CONFIG.S3.BUCKET_NAME;
  const region = API_CONFIG.S3.REGION;

  if (!bucketName || !region) {
    throw new Error('S3 configuration is incomplete');
  }

  return `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;
};

// Helper function to validate S3 URL
export const isValidS3Url = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.hostname.includes('.s3.') && parsed.hostname.includes('.amazonaws.com');
  } catch {
    return false;
  }
};

// Default headers for API requests
export const getDefaultHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Add auth token if available - check both admin and seller tokens
  const adminToken = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  const sellerToken = typeof window !== 'undefined' ? localStorage.getItem('seller_token') : null;
  const token = adminToken || sellerToken;
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Error handling
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public data?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Generic API request function
export const apiRequest = async <T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  const url = buildApiUrl(endpoint);
  const defaultHeaders = getDefaultHeaders();
  const optionsHeaders = (options.headers || {}) as Record<string, string>;
  const headers = { ...defaultHeaders, ...optionsHeaders };

  const config: RequestInit = {
    ...options,
    headers,
  };

  try {
    const response = await fetch(url, config);

    // Check if response is ok before trying to parse JSON
    if (!response.ok) {
      if (response.status === 401) {
        // Handle unauthorized access - clear tokens and redirect to login
        if (typeof window !== 'undefined') {
          console.warn('Unauthorized access detected (401). Clearing tokens and redirecting to login.');
          localStorage.removeItem('admin_token');
          localStorage.removeItem('admin_user');
          localStorage.removeItem('seller_token');
          localStorage.removeItem('seller_user');
          
          // Only redirect if not already on the login page to avoid infinite loops
          const pathname = window.location.pathname;
          if (pathname !== '/login' && !pathname.includes('/auth/')) {
            window.location.href = '/login?expired=true';
          }
        }
      }

      let errorMessage = 'Request failed';
      let errorData = null;

      try {
        const data = await response.json();
        errorMessage = data.message || errorMessage;
        errorData = data;
      } catch (parseError) {
        // If we can't parse the error response, use the status text
        errorMessage = response.statusText || errorMessage;
      }

      throw new ApiError(errorMessage, response.status, errorData);
    }

    const data = await response.json();
    
    // Normalize response: Some endpoints use 'status' instead of 'success'
    if (data && (data.status === 'success') && data.success === undefined) {
      data.success = true;
    } else if (data && (data.status === 'error' || data.status === 'fail' || data.status === 'failure') && data.success === undefined) {
      data.success = false;
    }
    
    return data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    // Handle different types of network errors
    if (error instanceof TypeError && error.message.includes('fetch')) {
      throw new ApiError('Network error - Unable to connect to server', 0, error);
    }

    throw new ApiError(
      'Network error',
      0,
      error
    );
  }
};