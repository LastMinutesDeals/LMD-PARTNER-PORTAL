import { API_CONFIG, apiRequest } from '@/config/api';

export interface SendToUserPayload {
  user_id: string;
  title: string;
  body: string;
  image?: string;
  data?: Record<string, any>;
}

export interface SendToTopicPayload {
  topic: string;
  title: string;
  body: string;
  image?: string;
  data?: Record<string, any>;
}

export interface BroadcastPayload {
  title: string;
  body: string;
  image?: string;
  data?: Record<string, any>;
}

export interface FCMStats {
  totalTokens: number;
  activeTokens: number;
  iosTokens: number;
  androidTokens: number;
  webTokens: number;
  totalUsers: number;
}

export interface Topic {
  _id?: string;
  name: string;
  description: string;
  subscribers?: number;
  subscriber_count?: number;
  is_active?: boolean;
  is_system?: boolean;
  category?: 'system' | 'marketing' | 'transactional' | 'promotional' | 'custom';
  createdAt?: string;
  updatedAt?: string;
  metadata?: Record<string, string>;
}

export interface FCMToken {
  user_id: string;
  user_name: string;
  user_email: string | null;
  user_phone: string | null;
  user_role: string;
  token: string;
  device_type: string;
  device_id: string | null;
  is_active: boolean;
  last_used: string | null;
  created_at: string | null;
}

export interface FCMTokensResponse {
  tokens: FCMToken[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  summary: {
    total_tokens: number;
    total_users: number;
    active_tokens: number;
  };
}

export interface AdminCustomerLite {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  userName?: string;
  role?: string;
}

export interface AdminCustomersResponse {
  data: AdminCustomerLite[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

/**
 * Send notification to a specific user
 */
export const sendNotificationToUser = async (payload: SendToUserPayload) => {
  try {
    const response = await apiRequest('/lmd/api/v1/admin/fcm/send-to-user', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response;
  } catch (error: any) {
    console.error('Failed to send notification to user:', error);
    throw new Error(error.message || 'Failed to send notification');
  }
};

/**
 * Send notification to a topic
 */
export const sendNotificationToTopic = async (payload: SendToTopicPayload) => {
  try {
    const response = await apiRequest('/lmd/api/v1/admin/fcm/send-to-topic', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response;
  } catch (error: any) {
    console.error('Failed to send notification to topic:', error);
    throw new Error(error.message || 'Failed to send notification');
  }
};

/**
 * Broadcast notification to all users
 */
export const broadcastNotification = async (payload: BroadcastPayload) => {
  try {
    const response = await apiRequest('/lmd/api/v1/admin/fcm/broadcast', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response;
  } catch (error: any) {
    console.error('Failed to broadcast notification:', error);
    throw new Error(error.message || 'Failed to broadcast notification');
  }
};

/**
 * Get FCM statistics
 */
export const getFCMStats = async (): Promise<FCMStats> => {
  try {
    const response = await apiRequest('/lmd/api/v1/admin/fcm/stats', {
      method: 'GET',
    });
    return response.data as FCMStats;
  } catch (error: any) {
    console.error('Failed to fetch FCM stats:', error);
    throw new Error(error.message || 'Failed to fetch FCM statistics');
  }
};

export interface FCMHistoryItem {
  _id: string;
  title: string;
  body: string;
  target_type: 'user' | 'topic' | 'broadcast';
  target_user_id?: string;
  target_topic?: string;
  status: 'success' | 'failed' | 'partial';
  success_count?: number;
  failure_count?: number;
  total_count?: number;
  createdAt: string;
}

export interface FCMHistoryResponse {
  notifications: FCMHistoryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const getFCMHistory = async (params?: {
  page?: number;
  limit?: number;
  q?: string;
  target_type?: string;
  status?: string;
}): Promise<FCMHistoryResponse> => {
  const queryParams = new URLSearchParams();
  if (params?.page) queryParams.set('page', String(params.page));
  if (params?.limit) queryParams.set('limit', String(params.limit));
  if (params?.q && params.q.trim()) queryParams.set('q', params.q.trim());
  if (params?.target_type) queryParams.set('target_type', params.target_type);
  if (params?.status) queryParams.set('status', params.status);

  const response = await apiRequest<{
    notifications: FCMHistoryItem[];
    pagination: FCMHistoryResponse['pagination'];
  }>(`/lmd/api/v1/admin/fcm/history?${queryParams.toString()}`, { method: 'GET' });

  return response.data as FCMHistoryResponse;
};

export const resendFCMHistoryItem = async (id: string) => {
  const response = await apiRequest(`/lmd/api/v1/admin/fcm/history/${id}/resend`, {
    method: 'POST',
  });
  return response;
};

/**
 * Get list of topics
 */
export const getTopics = async (): Promise<Topic[]> => {
  try {
    const response = await apiRequest('/lmd/api/v1/admin/fcm/topics', {
      method: 'GET',
    });
    return response.data as Topic[];
  } catch (error: any) {
    console.error('Failed to fetch topics:', error);
    throw new Error(error.message || 'Failed to fetch topics');
  }
};

/**
 * Get all users with FCM tokens (for admin to select)
 */
export const getUsersWithFCMTokens = async () => {
  try {
    // Legacy helper: keep for compatibility, but use the proper admin customers endpoint.
    const response = await apiRequest('/lmd/api/v1/auth/admin/customers?limit=20', {
      method: 'GET',
    });
    return response.data;
  } catch (error: any) {
    console.error('Failed to fetch users with FCM tokens:', error);
    throw new Error(error.message || 'Failed to fetch users');
  }
};

/**
 * Search customers (for selecting a user_id in FCM send UI).
 */
export const searchAdminCustomers = async (params: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<AdminCustomersResponse> => {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.set('page', String(params.page));
  if (params.limit) queryParams.set('limit', String(params.limit));
  if (params.search && params.search.trim()) queryParams.set('search', params.search.trim());

  const response = await apiRequest<AdminCustomerLite[]>(
    `/lmd/api/v1/auth/admin/customers?${queryParams.toString()}`,
    { method: 'GET' }
  );

  return {
    data: (response.data || []) as AdminCustomerLite[],
    pagination: response.pagination as any,
  };
};

/**
 * Get all FCM tokens of all users
 */
export const getAllFCMTokens = async (
  page: number = 1,
  limit: number = 100,
  activeOnly: boolean = false
): Promise<FCMTokensResponse> => {
  try {
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      active_only: activeOnly.toString(),
    });
    const response = await apiRequest(
      `/lmd/api/v1/admin/fcm/tokens?${queryParams.toString()}`,
      {
        method: 'GET',
      }
    );
    return response.data as FCMTokensResponse;
  } catch (error: any) {
    console.error('Failed to fetch all FCM tokens:', error);
    throw new Error(error.message || 'Failed to fetch FCM tokens');
  }
};

/**
 * Create a new FCM topic
 */
export const createTopic = async (payload: {
  name: string;
  description: string;
  category?: string;
  metadata?: Record<string, string>;
}): Promise<Topic> => {
  try {
    const response = await apiRequest('/lmd/api/v1/admin/fcm/topics', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.data as Topic;
  } catch (error: any) {
    console.error('Failed to create topic:', error);
    throw new Error(error.message || 'Failed to create topic');
  }
};

/**
 * Update an FCM topic
 */
export const updateTopic = async (
  topicId: string,
  payload: {
    description?: string;
    category?: string;
    is_active?: boolean;
    metadata?: Record<string, string>;
  }
): Promise<Topic> => {
  try {
    const response = await apiRequest(`/lmd/api/v1/admin/fcm/topics/${topicId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return response.data as Topic;
  } catch (error: any) {
    console.error('Failed to update topic:', error);
    throw new Error(error.message || 'Failed to update topic');
  }
};

/**
 * Delete an FCM topic
 */
export const deleteTopic = async (topicId: string): Promise<void> => {
  try {
    await apiRequest(`/lmd/api/v1/admin/fcm/topics/${topicId}`, {
      method: 'DELETE',
    });
  } catch (error: any) {
    console.error('Failed to delete topic:', error);
    throw new Error(error.message || 'Failed to delete topic');
  }
};

