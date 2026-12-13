'use client';

import React, { useState } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  Settings, 
  MoreVertical,
  Check,
  Archive,
  Trash2,
  Loader2,
  Bell
} from 'lucide-react';
import { useNotifications } from '@/contexts/NotificationContext';
import { Notification, NotificationType } from '@/types/notification';
import { formatDistanceToNow } from 'date-fns';

interface NotificationDropdownProps {
  onClose: () => void;
}

const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onClose }) => {
  const { 
    notifications, 
    loading, 
    markAsRead, 
    markAllAsRead, 
    archiveNotification,
    deleteNotification 
  } = useNotifications();
  
  const [loadingActions, setLoadingActions] = useState<Set<string>>(new Set());
  const [showMenuId, setShowMenuId] = useState<string | null>(null);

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

  const getPriorityColor = (priority: string) => {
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

  const unreadCount = (notifications || []).filter(n => !n.is_read).length;

  return (
    <div className="max-h-96 overflow-y-auto">
      {(notifications || []).length > 0 && unreadCount > 0 && (
        <div className="p-3 border-b border-gray-200">
          <button
            onClick={handleMarkAllAsRead}
            disabled={loadingActions.has('mark-all')}
            className="w-full text-left text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingActions.has('mark-all') ? (
              <Loader2 className="h-4 w-4 animate-spin inline mr-2" />
            ) : (
              <Check className="h-4 w-4 inline mr-2" />
            )}
            Mark all as read
          </button>
        </div>
      )}

      {loading ? (
        <div className="p-4 text-center">
          <Loader2 className="h-6 w-6 animate-spin mx-auto text-gray-400" />
          <p className="mt-2 text-sm text-gray-500">Loading notifications...</p>
        </div>
      ) : (notifications || []).length === 0 ? (
        <div className="p-4 text-center">
          <Bell className="h-8 w-8 mx-auto text-gray-400" />
          <p className="mt-2 text-sm text-gray-500">No notifications</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {(notifications || []).slice(0, 10).map((notification) => (
            <div
              key={notification._id}
              className={`p-4 hover:bg-gray-50 transition-colors ${
                !notification.is_read ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-0.5">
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
                  
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                    </p>
                    
                    {notification.action_url && notification.action_text && (
                      <a
                        href={notification.action_url}
                        className="text-xs text-blue-600 hover:text-blue-800"
                        onClick={onClose}
                      >
                        {notification.action_text}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {(notifications || []).length > 10 && (
        <div className="p-3 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full text-center text-sm text-blue-600 hover:text-blue-800"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
