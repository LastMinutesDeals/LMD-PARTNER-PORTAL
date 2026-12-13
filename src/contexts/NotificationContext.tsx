'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { notificationService } from '@/services/notificationService';
import { Notification, NotificationStats, NotificationFilters } from '@/types/notification';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  stats: NotificationStats | null;
  loading: boolean;
  error: string | null;
  refreshNotifications: () => Promise<void>;
  loadStats: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  archiveNotification: (id: string) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  createNotification: (data: any) => Promise<void>;
  filters: NotificationFilters;
  setFilters: (filters: NotificationFilters) => void;
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  setPagination: (pagination: any) => void;
  startAutoRefresh: () => void;
  stopAutoRefresh: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<NotificationFilters>({
    page: 1,
    limit: 20,
    sort_by: 'created_at',
    sort_order: 'desc',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    pages: 0,
  });

  // Auto-refresh state - controlled manually
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Methods to control auto-refresh
  const startAutoRefresh = useCallback(() => setAutoRefreshEnabled(true), []);
  const stopAutoRefresh = useCallback(() => setAutoRefreshEnabled(false), []);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated || !user) {
      console.log('Not authenticated or no user, skipping notification refresh');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      console.log('Fetching notifications with filters:', filters);
      // For admin dashboard, fetch all admin notifications instead of personal ones
      const response = await notificationService.getAdminNotifications(filters);
      
      // Debug logging
      console.log('Raw API Response:', response);
      console.log('Notifications array:', response.notifications);
      console.log('Unread count:', response.unreadCount);
      console.log('Pagination:', response.pagination);
      
      setNotifications(response.notifications || []);
      setUnreadCount(response.unreadCount || 0);
      setPagination(response.pagination || { page: 1, limit: 20, total: 0, pages: 0 });
    } catch (err) {
      console.error('Failed to load notifications:', err);
      // Don't set error for network issues to prevent UI breaking
      if (err instanceof Error && err.message === 'Network error') {
        console.warn('Network error loading notifications - server may be down');
        // Set empty state instead of error
        setNotifications([]);
        setUnreadCount(0);
        setPagination({ page: 1, limit: 20, total: 0, pages: 0 });
      } else {
        setError(err instanceof Error ? err.message : 'Failed to load notifications');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user, filters]);

  // Debounced refresh function to prevent rapid API calls
  const debouncedRefresh = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      refreshNotifications();
    }, 500); // 500ms debounce
  }, [refreshNotifications]);

  // Auto-refresh notifications only when enabled (on notifications page)
  useEffect(() => {
    if (!isAuthenticated || !user || !autoRefreshEnabled) {
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const interval = setInterval(() => {
      // Only refresh if there's no current error or if the error is not a network error
      if (!error || (error && !error.includes('Network error'))) {
        refreshNotifications();
      }
    }, 30000);

    intervalRef.current = interval;
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isAuthenticated, user, error, autoRefreshEnabled, refreshNotifications]);

  // Handle filter changes with debouncing
  useEffect(() => {
    if (isAuthenticated && user && autoRefreshEnabled) {
      console.log('Filters changed, debouncing refresh...');
      debouncedRefresh();
    }
    
    // Cleanup debounce timeout on unmount
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
    };
  }, [filters, isAuthenticated, user, autoRefreshEnabled, debouncedRefresh]);

  const loadStats = async () => {
    if (!isAuthenticated || !user) return;

    try {
      console.log('Loading notification stats for admin...');
      const statsData = await notificationService.getNotificationStats('admin');
      console.log('Notification stats loaded:', statsData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load notification stats:', err);
      // Don't break the UI for network errors
      if (err instanceof Error && err.message === 'Network error') {
        console.warn('Network error loading notification stats - server may be down');
        setStats(null);
      }
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await notificationService.markAsRead(id);
      
      // Update local state
      setNotifications(prev => 
        (prev || []).map(notification => 
          notification._id === id 
            ? { ...notification, is_read: true, read_at: new Date().toISOString() }
            : notification
        )
      );
      
      // Update unread count
      setUnreadCount(prev => Math.max(0, prev - 1));
      
      // Refresh stats
      loadStats();
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
      // Don't show error for network issues, just log it
      if (err instanceof Error && err.message === 'Network error') {
        console.warn('Network error marking notification as read - server may be down');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to mark notification as read');
      }
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      
      // Update local state
      setNotifications(prev => 
        prev.map(notification => ({
          ...notification,
          is_read: true,
          read_at: notification.is_read ? notification.read_at : new Date().toISOString(),
        }))
      );
      
      setUnreadCount(0);
      loadStats();
    } catch (err) {
      console.error('Failed to mark all notifications as read:', err);
      setError(err instanceof Error ? err.message : 'Failed to mark all notifications as read');
    }
  };

  const archiveNotification = async (id: string) => {
    try {
      await notificationService.archiveNotification(id);
      
      // Remove from local state
      setNotifications(prev => (prev || []).filter(notification => notification._id !== id));
      
      // Update unread count if the notification was unread
      const notification = (notifications || []).find(n => n._id === id);
      if (notification && !notification.is_read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      loadStats();
    } catch (err) {
      console.error('Failed to archive notification:', err);
      setError(err instanceof Error ? err.message : 'Failed to archive notification');
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await notificationService.deleteNotification(id);
      
      // Remove from local state
      setNotifications(prev => (prev || []).filter(notification => notification._id !== id));
      
      // Update unread count if the notification was unread
      const notification = (notifications || []).find(n => n._id === id);
      if (notification && !notification.is_read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
      
      loadStats();
    } catch (err) {
      console.error('Failed to delete notification:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete notification');
    }
  };

  const createNotification = async (data: any) => {
    try {
      await notificationService.createNotification(data);
      refreshNotifications();
      loadStats();
    } catch (err) {
      console.error('Failed to create notification:', err);
      setError(err instanceof Error ? err.message : 'Failed to create notification');
    }
  };

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    stats,
    loading,
    error,
    refreshNotifications,
    loadStats,
    markAsRead,
    markAllAsRead,
    archiveNotification,
    deleteNotification,
    createNotification,
    filters,
    setFilters,
    pagination,
    setPagination,
    startAutoRefresh,
    stopAutoRefresh,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
