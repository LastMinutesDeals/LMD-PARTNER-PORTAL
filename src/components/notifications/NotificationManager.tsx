'use client';

import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Filter, 
  Search, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  Settings,
  Archive,
  Trash2,
  Check,
  Loader2,
  MoreVertical,
  Calendar,
  User,
  Tag,
  Monitor
} from 'lucide-react';
import { useNotifications } from '@/contexts/NotificationContext';
import { Notification, NotificationType, NotificationPriority } from '@/types/notification';
import { formatDistanceToNow, format } from 'date-fns';
import NotificationTabs from './NotificationTabs';
import NotificationFilters from './NotificationFilters';
import { AdminRoute } from '../ProtectedRoute';
import Layout from '../Layout';

const NotificationManager: React.FC = () => {
  const { 
    notifications, 
    loading, 
    error, 
    markAsRead, 
    markAllAsRead, 
    archiveNotification,
    deleteNotification,
    createNotification,
    filters,
    setFilters,
    pagination,
    refreshNotifications,
    startAutoRefresh,
    stopAutoRefresh
  } = useNotifications();
  

  const [showFilters, setShowFilters] = useState(false);
  const [selectedNotifications, setSelectedNotifications] = useState<Set<string>>(new Set());
  const [loadingActions, setLoadingActions] = useState<Set<string>>(new Set());
  const [showMenuId, setShowMenuId] = useState<string | null>(null);

  // Start auto-refresh and manually refresh notifications when component mounts
  useEffect(() => {
    console.log('NotificationManager: Starting auto-refresh and initial load');
    startAutoRefresh();
    refreshNotifications();
    
    return () => {
      console.log('NotificationManager: Stopping auto-refresh');
      stopAutoRefresh();
    };
  }, []); // Empty dependency array to run only once on mount

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'system':
        return <Settings className="h-5 w-5 text-blue-500" />;
      default:
        return <Info className="h-5 w-5 text-blue-500" />;
    }
  };

  const getPriorityColor = (priority: NotificationPriority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'low':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleMarkAsRead = async (notification: Notification) => {
    if (notification.is_read) return;
    
    setLoadingActions(prev => new Set(prev).add(notification._id));
    try {
      await markAsRead(notification._id);
    } finally {
      setLoadingActions(prev => {
        const newSet = new Set(prev);
        newSet.delete(notification._id);
        return newSet;
      });
    }
  };

  const handleArchive = async (notification: Notification) => {
    setLoadingActions(prev => new Set(prev).add(notification._id));
    try {
      await archiveNotification(notification._id);
    } finally {
      setLoadingActions(prev => {
        const newSet = new Set(prev);
        newSet.delete(notification._id);
        return newSet;
      });
      setShowMenuId(null);
    }
  };

  const handleDelete = async (notification: Notification) => {
    // Show confirmation dialog
    const confirmed = window.confirm(
      `Are you sure you want to delete the notification "${notification.title}"? This action cannot be undone.`
    );
    
    if (!confirmed) return;
    
    setLoadingActions(prev => new Set(prev).add(notification._id));
    try {
      await deleteNotification(notification._id);
    } finally {
      setLoadingActions(prev => {
        const newSet = new Set(prev);
        newSet.delete(notification._id);
        return newSet;
      });
      setShowMenuId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    setLoadingActions(prev => new Set(prev).add('mark-all'));
    try {
      await markAllAsRead();
    } finally {
      setLoadingActions(prev => {
        const newSet = new Set(prev);
        newSet.delete('mark-all');
        return newSet;
      });
    }
  };

  const handleSelectNotification = (id: string) => {
    setSelectedNotifications(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    const notificationsArray = notifications || [];
    if (selectedNotifications.size === notificationsArray.length) {
      setSelectedNotifications(new Set());
    } else {
      setSelectedNotifications(new Set(notificationsArray.map(n => n._id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedNotifications.size === 0) return;
    
    // Show confirmation dialog
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedNotifications.size} notification${selectedNotifications.size > 1 ? 's' : ''}? This action cannot be undone.`
    );
    
    if (!confirmed) return;
    
    setLoadingActions(prev => new Set(prev).add('bulk-delete'));
    
    try {
      // Delete notifications one by one
      const deletePromises = Array.from(selectedNotifications).map(id => 
        deleteNotification(id)
      );
      
      await Promise.all(deletePromises);
      
      // Clear selection after successful deletion
      setSelectedNotifications(new Set());
    } catch (error) {
      console.error('Error during bulk delete:', error);
      // You might want to show a toast notification here
    } finally {
      setLoadingActions(prev => {
        const newSet = new Set(prev);
        newSet.delete('bulk-delete');
        return newSet;
      });
    }
  };

  const handleDeleteAll = async () => {
    const notificationsArray = notifications || [];
    if (notificationsArray.length === 0) return;
    
    // Show confirmation dialog
    const confirmed = window.confirm(
      `Are you sure you want to delete ALL ${notificationsArray.length} notifications? This action cannot be undone.`
    );
    
    if (!confirmed) return;
    
    setLoadingActions(prev => new Set(prev).add('delete-all'));
    
    try {
      // Delete all notifications
      const deletePromises = notificationsArray.map(notification => 
        deleteNotification(notification._id)
      );
      
      await Promise.all(deletePromises);
      
      // Clear selection after successful deletion
      setSelectedNotifications(new Set());
    } catch (error) {
      console.error('Error during delete all:', error);
      // You might want to show a toast notification here
    } finally {
      setLoadingActions(prev => {
        const newSet = new Set(prev);
        newSet.delete('delete-all');
        return newSet;
      });
    }
  };

  const handlePageChange = (page: number) => {
    setFilters({ ...filters, page });
  };

  const unreadCount = (notifications || []).filter(n => !n.is_read).length;

  return (
    <AdminRoute>
      <Layout>
        <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600">Manage and monitor system notifications</p>
        </div>
        
      </div>

      {/* Debug Information */}
      {process.env.NODE_ENV === 'development' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <h4 className="text-sm font-medium text-yellow-800 mb-2">Debug Information</h4>
          <div className="text-xs text-yellow-700 space-y-1">
            <div>Loading: {loading ? 'Yes' : 'No'}</div>
            <div>Error: {error || 'None'}</div>
            <div>Notifications Count: {notifications?.length || 0}</div>
            <div>Unread Count: {pagination?.total || 0}</div>
            <div>Current Filters: {JSON.stringify(filters)}</div>
            <div>Pagination: {JSON.stringify(pagination)}</div>
          </div>
          <div className="flex gap-2 mt-2">
            <button
              onClick={refreshNotifications}
              className="px-3 py-1 bg-yellow-600 text-white text-xs rounded hover:bg-yellow-700"
            >
              Manual Refresh
            </button>
            <button
              onClick={async () => {
                try {
                  console.log('Creating test notification...');
                  const result = await createNotification({
                    title: 'Test Notification',
                    message: 'This is a test notification created at ' + new Date().toLocaleTimeString(),
                    type: 'info',
                    priority: 'medium',
                    recipient_type: 'admin',
                  });
                  console.log('Test notification created successfully:', result);
                  alert('Test notification created successfully! Check the notifications list.');
                } catch (error) {
                  console.error('Failed to create test notification:', error);
                  alert('Failed to create test notification: ' + (error instanceof Error ? error.message : 'Unknown error'));
                }
              }}
              className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
            >
              Create Test Notification
            </button>
            <button
              onClick={async () => {
                try {
                  console.log('Testing server connectivity...');
                  
                  // Test basic server connectivity
                  const response = await fetch('http://localhost:4000/lmd/api/v1/health', {
                    method: 'GET',
                    headers: {
                      'Content-Type': 'application/json',
                    },
                  });
                  
                  if (response.ok) {
                    const data = await response.json();
                    alert(`✅ Server is running!\nStatus: ${response.status}\nResponse: ${JSON.stringify(data, null, 2)}`);
                  } else {
                    alert(`⚠️ Server responded with status: ${response.status}\nThis might indicate a server issue.`);
                  }
                } catch (error) {
                  console.error('Server connectivity test failed:', error);
                  alert(`❌ Cannot connect to server!\n\nError: ${error instanceof Error ? error.message : 'Unknown error'}\n\nPlease check:\n1. Backend server is running on port 4000\n2. No firewall blocking the connection\n3. Server is accessible at http://localhost:4000`);
                }
              }}
              className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
            >
              Test Server
            </button>
          </div>
        </div>
      )}

      {/* Create Notification Form with Tabs */}
      <NotificationTabs />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Bell className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total</dt>
                  <dd className="text-lg font-medium text-gray-900">{(notifications || []).length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-6 w-6 text-green-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Read</dt>
                  <dd className="text-lg font-medium text-gray-900">{(notifications || []).length - unreadCount}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertTriangle className="h-6 w-6 text-yellow-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Unread</dt>
                  <dd className="text-lg font-medium text-gray-900">{unreadCount}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Monitor className="h-6 w-6 text-blue-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">System</dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {(notifications || []).filter(n => n.type === 'system').length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </button>
              
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  disabled={loadingActions.has('mark-all')}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {loadingActions.has('mark-all') ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4 mr-2" />
                  )}
                  Mark All Read
                </button>
              )}

              {selectedNotifications.size > 0 && (
                <button
                  onClick={handleBulkDelete}
                  disabled={loadingActions.has('bulk-delete')}
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                >
                  {loadingActions.has('bulk-delete') ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  Delete Selected ({selectedNotifications.size})
                </button>
              )}

              {(notifications || []).length > 0 && (
                <button
                  onClick={handleDeleteAll}
                  disabled={loadingActions.has('delete-all')}
                  className="inline-flex items-center px-3 py-2 border border-red-300 text-sm leading-4 font-medium rounded-md text-red-700 bg-red-50 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                >
                  {loadingActions.has('delete-all') ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  Delete All
                </button>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedNotifications.size === (notifications || []).length && (notifications || []).length > 0}
                onChange={handleSelectAll}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-500">Select All</span>
            </div>
          </div>

          {showFilters && (
            <NotificationFilters 
              filters={filters}
              onFiltersChange={setFilters}
            />
          )}
        </div>
      </div>

      {/* Notifications List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        {loading ? (
          <div className="p-8 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">Loading notifications...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <XCircle className="h-8 w-8 mx-auto text-red-400" />
            <p className="mt-2 text-sm text-red-600">{error}</p>
          </div>
        ) : (notifications || []).length === 0 ? (
          <div className="p-8 text-center">
            <Bell className="h-8 w-8 mx-auto text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">No notifications found</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {(notifications || []).map((notification) => (
              <li key={notification._id}>
                <div className={`px-4 py-4 hover:bg-gray-50 ${
                  !notification.is_read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedNotifications.has(notification._id)}
                        onChange={() => handleSelectNotification(notification._id)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      
                      <div className="flex-shrink-0">
                        {getIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className={`text-sm font-medium ${
                            !notification.is_read ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {notification.title}
                          </p>
                          
                          <div className="flex items-center space-x-2">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
                              getPriorityColor(notification.priority)
                            }`}>
                              {notification.priority}
                            </span>
                            
                            <div className="relative">
                              <button
                                onClick={() => setShowMenuId(
                                  showMenuId === notification._id ? null : notification._id
                                )}
                                className="text-gray-400 hover:text-gray-600"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </button>
                              
                              {showMenuId === notification._id && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 z-10">
                                  <div className="py-1">
                                    {!notification.is_read && (
                                      <button
                                        onClick={() => handleMarkAsRead(notification)}
                                        disabled={loadingActions.has(notification._id)}
                                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                                      >
                                        {loadingActions.has(notification._id) ? (
                                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        ) : (
                                          <Check className="h-4 w-4 mr-2" />
                                        )}
                                        Mark as read
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleArchive(notification)}
                                      disabled={loadingActions.has(notification._id)}
                                      className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                                    >
                                      {loadingActions.has(notification._id) ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                      ) : (
                                        <Archive className="h-4 w-4 mr-2" />
                                      )}
                                      Archive
                                    </button>
                                    <button
                                      onClick={() => handleDelete(notification)}
                                      disabled={loadingActions.has(notification._id)}
                                      className="flex items-center w-full px-4 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50"
                                    >
                                      {loadingActions.has(notification._id) ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                      ) : (
                                        <Trash2 className="h-4 w-4 mr-2" />
                                      )}
                                      Delete
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                          {notification.message}
                        </p>
                        
                        <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {format(new Date(notification.createdAt), 'MMM dd, yyyy HH:mm')}
                          </div>
                          
                          {notification.sender_name && (
                            <div className="flex items-center">
                              <User className="h-3 w-3 mr-1" />
                              {notification.sender_name}
                            </div>
                          )}
                          
                          <div className="flex items-center">
                            <Tag className="h-3 w-3 mr-1" />
                            {notification.type}
                          </div>
                        </div>
                        
                        {notification.action_url && notification.action_text && (
                          <div className="mt-2">
                            <a
                              href={notification.action_url}
                              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
                            >
                              {notification.action_text}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Pagination */}
      {(pagination?.pages || 0) > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => handlePageChange((pagination?.page || 1) - 1)}
              disabled={(pagination?.page || 1) === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange((pagination?.page || 1) + 1)}
              disabled={(pagination?.page || 1) === (pagination?.pages || 1)}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">{((pagination?.page || 1) - 1) * (pagination?.limit || 20) + 1}</span>
                {' '}to{' '}
                <span className="font-medium">
                  {Math.min((pagination?.page || 1) * (pagination?.limit || 20), pagination?.total || 0)}
                </span>
                {' '}of{' '}
                <span className="font-medium">{pagination?.total || 0}</span>
                {' '}results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  onClick={() => handlePageChange((pagination?.page || 1) - 1)}
                  disabled={(pagination?.page || 1) === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(5, pagination?.pages || 1) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        page === (pagination?.page || 1)
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => handlePageChange((pagination?.page || 1) + 1)}
                  disabled={(pagination?.page || 1) === (pagination?.pages || 1)}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

        </div>
      </Layout>
    </AdminRoute>
  );
};

export default NotificationManager;
