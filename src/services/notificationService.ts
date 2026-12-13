import { apiRequest } from '@/config/api';
import {
  Notification,
  NotificationStats,
  NotificationFilters,
  NotificationResponse,
  CreateNotificationRequest,
  BulkNotificationRequest,
} from '@/types/notification';

const NOTIFICATION_ENDPOINTS = {
  ADMIN: {
    GET: '/lmd/api/v1/retail/notifications/admin',
    STATS: '/lmd/api/v1/retail/notifications/admin/stats',
    GET_BY_ID: (id: string) => `/lmd/api/v1/retail/notifications/admin/${id}`,
    CREATE: '/lmd/api/v1/retail/notifications/admin/create',
    BULK: '/lmd/api/v1/retail/notifications/admin/bulk',
    MARK_READ: (id: string) => `/lmd/api/v1/retail/notifications/admin/${id}/read`,
    MARK_ALL_READ: '/lmd/api/v1/retail/notifications/admin/mark-all-read',
    ARCHIVE: (id: string) => `/lmd/api/v1/retail/notifications/admin/${id}/archive`,
    DELETE: (id: string) => `/lmd/api/v1/retail/notifications/admin/${id}`,
    PUBLIC: '/lmd/api/v1/retail/notifications/admin/public',
  },
  VENDOR: {
    GET: '/lmd/api/v1/retail/notifications/vendor',
    STATS: '/lmd/api/v1/retail/notifications/vendor/stats',
    GET_BY_ID: (id: string) => `/lmd/api/v1/retail/notifications/vendor/${id}`,
    MARK_READ: (id: string) => `/lmd/api/v1/retail/notifications/vendor/${id}/read`,
    MARK_ALL_READ: '/lmd/api/v1/retail/notifications/vendor/mark-all-read',
  },
  CUSTOMER: {
    GET: '/lmd/api/v1/retail/notifications/customer',
    STATS: '/lmd/api/v1/retail/notifications/customer/stats',
    GET_BY_ID: (id: string) => `/lmd/api/v1/retail/notifications/customer/${id}`,
    MARK_READ: (id: string) => `/lmd/api/v1/retail/notifications/customer/${id}/read`,
    MARK_ALL_READ: '/lmd/api/v1/retail/notifications/customer/mark-all-read',
  },
  PERSONAL: '/lmd/api/v1/retail/notifications/personal',
  PUBLIC: '/lmd/api/v1/retail/notifications/public',
};

class NotificationService {
  /**
   * Get notifications with filters (role-based)
   */
  async getAdminNotifications(filters: NotificationFilters = {}): Promise<NotificationResponse> {
    // Get user role from localStorage to determine the correct endpoint
    const storedUser = localStorage.getItem('admin_user');
    let userRole = 'ADMIN'; // default fallback
    
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        userRole = userData.role || 'ADMIN';
      } catch (error) {
        console.error('Error parsing stored user data:', error);
      }
    }

    // Choose the correct endpoint based on user role
    let notificationsEndpoint: string;
    switch (userRole) {
      case 'ADMIN':
        notificationsEndpoint = NOTIFICATION_ENDPOINTS.ADMIN.GET;
        break;
      case 'VENDOR':
      case 'SELLER':
        notificationsEndpoint = NOTIFICATION_ENDPOINTS.VENDOR.GET;
        break;
      case 'CUSTOMER':
        notificationsEndpoint = NOTIFICATION_ENDPOINTS.CUSTOMER.GET;
        break;
      default:
        notificationsEndpoint = NOTIFICATION_ENDPOINTS.ADMIN.GET;
    }

    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.type) params.append('type', filters.type);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.is_read !== undefined) params.append('is_read', filters.is_read.toString());
    if (filters.recipient_type) params.append('recipient_type', filters.recipient_type);
    if (filters.sort_by) params.append('sort_by', filters.sort_by);
    if (filters.sort_order) params.append('sort_order', filters.sort_order);

    const queryString = params.toString();
    const endpoint = queryString ? `${notificationsEndpoint}?${queryString}` : notificationsEndpoint;
    
    const response = await apiRequest<any>(endpoint);
    
    // Handle different response structures
    if ((response as any).status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Get personal notifications for the current user
   */
  async getPersonalNotifications(filters: NotificationFilters = {}): Promise<NotificationResponse> {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.type) params.append('type', filters.type);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.is_read !== undefined) params.append('is_read', filters.is_read.toString());
    if (filters.sort_by) params.append('sort_by', filters.sort_by);
    if (filters.sort_order) params.append('sort_order', filters.sort_order);

    const queryString = params.toString();
    const endpoint = queryString ? `${NOTIFICATION_ENDPOINTS.PERSONAL}?${queryString}` : NOTIFICATION_ENDPOINTS.PERSONAL;
    
    const response = await apiRequest<any>(endpoint);
    
    // Handle the API response structure: { status: "success", data: { notifications: [], pagination: {}, unreadCount: 0 }, message: "..." }
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    
    // Handle alternative response structure: { success: true, data: { notifications: [], pagination: {}, unreadCount: 0 } }
    if (response.success && response.data) {
      return response.data;
    }
    
    // Fallback for direct response structure
    return response as any;
  }

  /**
   * Get public notifications
   */
  async getPublicNotifications(filters: NotificationFilters = {}): Promise<NotificationResponse> {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.type) params.append('type', filters.type);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.sort_by) params.append('sort_by', filters.sort_by);
    if (filters.sort_order) params.append('sort_order', filters.sort_order);

    const queryString = params.toString();
    const endpoint = queryString ? `${NOTIFICATION_ENDPOINTS.PUBLIC}?${queryString}` : NOTIFICATION_ENDPOINTS.PUBLIC;
    
    const response = await apiRequest<any>(endpoint);
    
    // Handle different response structures
    if ((response as any).status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Get notification by ID
   */
  async getNotificationById(id: string): Promise<Notification> {
    const response = await apiRequest<any>(NOTIFICATION_ENDPOINTS.ADMIN.GET_BY_ID(id));
    
    // Handle different response structures
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Get notification statistics
   */
  async getNotificationStats(recipient_type: string = 'admin'): Promise<NotificationStats> {
    // Get user role from localStorage to determine the correct endpoint
    const storedUser = localStorage.getItem('admin_user');
    let userRole = 'ADMIN'; // default fallback
    
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        userRole = userData.role || 'ADMIN';
      } catch (error) {
        console.error('Error parsing stored user data:', error);
      }
    }

    // Choose the correct endpoint based on user role
    let statsEndpoint: string;
    switch (userRole) {
      case 'ADMIN':
        statsEndpoint = NOTIFICATION_ENDPOINTS.ADMIN.STATS;
        break;
      case 'VENDOR':
      case 'SELLER':
        statsEndpoint = NOTIFICATION_ENDPOINTS.VENDOR.STATS;
        break;
      case 'CUSTOMER':
        statsEndpoint = NOTIFICATION_ENDPOINTS.CUSTOMER.STATS;
        break;
      default:
        statsEndpoint = NOTIFICATION_ENDPOINTS.ADMIN.STATS;
    }

    const response = await apiRequest<any>(
      `${statsEndpoint}?recipient_type=${recipient_type}`
    );
    
    // Handle different response structures
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Create a new notification
   */
  async createNotification(data: CreateNotificationRequest): Promise<Notification> {
    const response = await apiRequest<any>(NOTIFICATION_ENDPOINTS.ADMIN.CREATE, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    
    // Handle different response structures
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Send bulk notifications
   */
  async sendBulkNotifications(data: BulkNotificationRequest): Promise<{ notifications: Notification[]; count: number }> {
    const response = await apiRequest<any>(
      NOTIFICATION_ENDPOINTS.ADMIN.BULK,
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    
    // Handle different response structures
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Create a public notification
   */
  async createPublicNotification(data: Omit<CreateNotificationRequest, 'recipient_type'>): Promise<Notification> {
    const response = await apiRequest<any>(NOTIFICATION_ENDPOINTS.ADMIN.PUBLIC, {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        recipient_type: 'public',
      }),
    });
    
    // Handle different response structures
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(id: string): Promise<Notification> {
    const response = await apiRequest<any>(NOTIFICATION_ENDPOINTS.ADMIN.MARK_READ(id), {
      method: 'PATCH',
    });
    
    // Handle different response structures
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(recipient_type: string = 'admin'): Promise<{ modifiedCount: number }> {
    const response = await apiRequest<any>(
      `${NOTIFICATION_ENDPOINTS.ADMIN.MARK_ALL_READ}?recipient_type=${recipient_type}`,
      {
        method: 'PATCH',
      }
    );
    
    // Handle different response structures
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Archive notification
   */
  async archiveNotification(id: string): Promise<Notification> {
    const response = await apiRequest<any>(NOTIFICATION_ENDPOINTS.ADMIN.ARCHIVE(id), {
      method: 'PATCH',
    });
    
    // Handle different response structures
    if (response.status === 'success' && response.data) {
      return response.data;
    }
    if (response.success && response.data) {
      return response.data;
    }
    
    return response as any;
  }

  /**
   * Delete notification
   */
  async deleteNotification(id: string): Promise<void> {
    await apiRequest(NOTIFICATION_ENDPOINTS.ADMIN.DELETE(id), {
      method: 'DELETE',
    });
  }
}

export const notificationService = new NotificationService();
