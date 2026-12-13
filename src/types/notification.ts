export interface Notification {
  _id: string;
  title: string;
  message: string;
  type: NotificationType;
  priority: NotificationPriority;
  recipient_type: RecipientType;
  recipient_id?: string;
  recipient_model?: string;
  sender_id?: {
    _id: string;
    email: string;
    fullName: string;
    id: string;
  } | string;
  sender_name?: string;
  is_read: boolean;
  read_at?: string;
  action_url?: string;
  action_text?: string;
  metadata?: Record<string, any>;
  expires_at?: string;
  status: NotificationStatus;
  createdAt: string;
  updatedAt: string;
  __v?: number;
  timeAgo?: string;
  isUrgent?: boolean;
  id?: string;
}

export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'system';
export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';
export type RecipientType = 'admin' | 'vendor' | 'customer' | 'all' | 'public';
export type NotificationStatus = 'active' | 'archived' | 'deleted';

export interface NotificationStats {
  total: number;
  unread: number;
  read: number;
  byType: Record<NotificationType, number>;
  byPriority: Record<NotificationPriority, number>;
}

export interface NotificationFilters {
  page?: number;
  limit?: number;
  type?: NotificationType;
  priority?: NotificationPriority;
  is_read?: boolean;
  recipient_type?: RecipientType;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  search?: string;
  date_range?: string;
}

export interface NotificationResponse {
  notifications: Notification[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  unreadCount: number;
}

export interface CreateNotificationRequest {
  title: string;
  message: string;
  type?: NotificationType;
  priority?: NotificationPriority;
  recipient_type: RecipientType;
  recipient_id?: string;
  action_url?: string;
  action_text?: string;
  metadata?: Record<string, any>;
  expires_at?: string;
  // Email specific fields
  send_email?: boolean;
  email_subject?: string;
  email_template?: string;
  email_content?: string;
}

export interface BulkNotificationRequest {
  title: string;
  message: string;
  type?: NotificationType;
  priority?: NotificationPriority;
  recipient_ids: string[];
  recipient_type: RecipientType;
  action_url?: string;
  action_text?: string;
  metadata?: Record<string, any>;
}
