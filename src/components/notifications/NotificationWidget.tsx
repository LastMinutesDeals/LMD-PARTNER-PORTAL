'use client';

import React from 'react';
import { Bell, CheckCircle, AlertTriangle, Info, Settings } from 'lucide-react';
import { useNotifications } from '@/contexts/NotificationContext';
import Link from 'next/link';

const NotificationWidget: React.FC = () => {
  const { notifications, unreadCount, loading } = useNotifications();

  const recentNotifications = (notifications || []).slice(0, 5);

  const getIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  if (loading) {
    return (
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-5">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Bell className="h-6 w-6 text-gray-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">Recent Notifications</dt>
                <dd className="text-lg font-medium text-gray-900">Loading...</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Bell className="h-6 w-6 text-gray-400" />
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">Recent Notifications</dt>
                <dd className="text-lg font-medium text-gray-900">
                  {(unreadCount || 0) > 0 ? `${unreadCount} unread` : 'All caught up'}
                </dd>
              </dl>
            </div>
          </div>
          <Link
            href="/notifications"
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            View all
          </Link>
        </div>
      </div>
      
      {recentNotifications.length > 0 && (
        <div className="border-t border-gray-200">
          <div className="px-5 py-3">
            <div className="space-y-3">
              {recentNotifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`flex items-start space-x-3 ${
                    !notification.is_read ? 'bg-blue-50 p-2 rounded-md' : ''
                  }`}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${
                      !notification.is_read ? 'text-gray-900' : 'text-gray-700'
                    }`}>
                      {notification.title}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(notification.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {recentNotifications.length === 0 && (
        <div className="border-t border-gray-200">
          <div className="px-5 py-3 text-center">
            <Bell className="h-8 w-8 mx-auto text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">No recent notifications</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationWidget;
