'use client';

import { useEffect, useMemo, useState } from 'react';
import { X, Send, User, Users, Globe, Loader2, Image, Link as LinkIcon, Search } from 'lucide-react';
import {
  sendNotificationToUser,
  sendNotificationToTopic,
  broadcastNotification,
  searchAdminCustomers,
  type AdminCustomerLite,
} from '@/lib/api/fcm';

interface SendFCMModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

type NotificationType = 'user' | 'topic' | 'broadcast';

export default function SendFCMModal({ onClose, onSuccess }: SendFCMModalProps) {
  const [type, setType] = useState<NotificationType>('topic');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [userId, setUserId] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [userResults, setUserResults] = useState<AdminCustomerLite[]>([]);
  const [userSearchLoading, setUserSearchLoading] = useState(false);
  const [userSearchError, setUserSearchError] = useState('');
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [topic, setTopic] = useState('all_users');
  const [imageUrl, setImageUrl] = useState('');
  const [clickAction, setClickAction] = useState('');
  const [customData, setCustomData] = useState('{}');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedUser = useMemo(() => {
    if (!userId) return null;
    return userResults.find((u) => u._id === userId) || null;
  }, [userId, userResults]);

  useEffect(() => {
    if (type !== 'user') return;

    const q = userSearch.trim();
    setUserSearchError('');

    if (!q) {
      setUserResults([]);
      setShowUserDropdown(false);
      return;
    }

    let cancelled = false;
    setUserSearchLoading(true);
    setShowUserDropdown(true);

    const t = setTimeout(async () => {
      try {
        const res = await searchAdminCustomers({ search: q, page: 1, limit: 10 });
        if (cancelled) return;
        setUserResults(res.data || []);
      } catch (e: any) {
        if (cancelled) return;
        setUserResults([]);
        setUserSearchError(e?.message || 'Failed to search users');
      } finally {
        if (!cancelled) setUserSearchLoading(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [type, userSearch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const customDataParsed = customData.trim() ? JSON.parse(customData) : {};
      const notificationData = {
        ...customDataParsed,
        click_action: clickAction || 'FLUTTER_NOTIFICATION_CLICK',
      };

      let result;

      if (type === 'user') {
        result = await sendNotificationToUser({
          user_id: userId,
          title,
          body,
          image: imageUrl || undefined,
          data: notificationData,
        });
      } else if (type === 'topic') {
        result = await sendNotificationToTopic({
          topic,
          title,
          body,
          image: imageUrl || undefined,
          data: notificationData,
        });
      } else {
        result = await broadcastNotification({
          title,
          body,
          image: imageUrl || undefined,
          data: notificationData,
        });
      }

      if (result.success) {
        onSuccess();
        alert(`✅ Notification sent successfully!`);
      } else {
        throw new Error(result.message || 'Failed to send notification');
      }
    } catch (err: any) {
      console.error('Failed to send notification:', err);
      setError(err.message || 'Failed to send notification');
    } finally {
      setLoading(false);
    }
  };

  const commonTopics = [
    'all_users',
    'customers',
    'sellers',
    'flash_sales',
    'new_arrivals',
    'order_updates',
    'payment_alerts',
    'promotions',
  ];

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-75 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
      <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Send Push Notification</h3>
            <p className="text-sm text-gray-600 mt-1">Send notifications to users mobile devices</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative">
              {error}
            </div>
          )}

          {/* Notification Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Notification Type
            </label>
            <div className="grid grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setType('user')}
                className={`flex flex-col items-center p-4 border-2 rounded-lg transition-all ${
                  type === 'user'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <User className="h-8 w-8 mb-2" />
                <span className="text-sm font-medium">Single User</span>
              </button>
              <button
                type="button"
                onClick={() => setType('topic')}
                className={`flex flex-col items-center p-4 border-2 rounded-lg transition-all ${
                  type === 'topic'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Users className="h-8 w-8 mb-2" />
                <span className="text-sm font-medium">Topic</span>
              </button>
              <button
                type="button"
                onClick={() => setType('broadcast')}
                className={`flex flex-col items-center p-4 border-2 rounded-lg transition-all ${
                  type === 'broadcast'
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Globe className="h-8 w-8 mb-2" />
                <span className="text-sm font-medium">Broadcast</span>
              </button>
            </div>
          </div>

          {/* Recipient */}
          {type === 'user' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                User <span className="text-red-500">*</span>
              </label>

              {/* Search */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  onFocus={() => userSearch.trim() && setShowUserDropdown(true)}
                  placeholder="Search by name, email, phone, username…"
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />

                {showUserDropdown && (
                  <div className="absolute z-50 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                    <div className="max-h-64 overflow-y-auto">
                      {userSearchLoading ? (
                        <div className="px-4 py-3 text-sm text-gray-600 flex items-center">
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Searching…
                        </div>
                      ) : userSearchError ? (
                        <div className="px-4 py-3 text-sm text-red-600">
                          {userSearchError}
                        </div>
                      ) : userResults.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-gray-600">
                          No users found.
                        </div>
                      ) : (
                        userResults.map((u) => {
                          const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.userName || 'Unknown';
                          const secondary = u.email || u.phone || u.userName || '';
                          return (
                            <button
                              key={u._id}
                              type="button"
                              onClick={() => {
                                setUserId(u._id);
                                setShowUserDropdown(false);
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors"
                            >
                              <div className="text-sm font-medium text-gray-900">{name}</div>
                              <div className="text-xs text-gray-600 mt-0.5 truncate">
                                {secondary ? secondary : u._id}
                              </div>
                              <div className="text-[11px] text-gray-400 mt-0.5 font-mono truncate">
                                {u._id}
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>

                    <div className="px-3 py-2 border-t border-gray-100 flex justify-between items-center bg-gray-50">
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserDropdown(false);
                        }}
                        className="text-xs text-gray-600 hover:text-gray-900"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setUserSearch('');
                          setUserResults([]);
                          setUserId('');
                          setShowUserDropdown(false);
                        }}
                        className="text-xs text-red-600 hover:text-red-700"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Selected user */}
              <div className="mt-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    Selected user_id: <span className="font-mono">{userId || '—'}</span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowUserDropdown((v) => !v)}
                    className="text-xs text-blue-600 hover:text-blue-700"
                    disabled={!userSearch.trim()}
                  >
                    {showUserDropdown ? 'Hide results' : 'Show results'}
                  </button>
                </div>
                {selectedUser && (
                  <p className="text-xs text-gray-600 mt-1">
                    {`${selectedUser.firstName || ''} ${selectedUser.lastName || ''}`.trim() || selectedUser.userName || 'User'}{' '}
                    {selectedUser.email ? `(${selectedUser.email})` : ''}
                  </p>
                )}
              </div>

              {/* Hidden required input to keep form validation simple */}
              <input type="hidden" value={userId} required readOnly />
            </div>
          )}

          {type === 'topic' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Topic <span className="text-red-500">*</span>
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {commonTopics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Select a topic to send notifications to all subscribers
              </p>
            </div>
          )}

          {type === 'broadcast' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Warning:</strong> This will send the notification to ALL app users. Please use carefully.
              </p>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 🎉 Flash Sale Alert!"
              required
              maxLength={100}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              {title.length}/100 characters
            </p>
          </div>

          {/* Body */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message <span className="text-red-500">*</span>
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Enter your notification message..."
              required
              maxLength={500}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              {body.length}/500 characters
            </p>
          </div>

          {/* Image URL (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Image URL (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Image className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Add an image to make your notification more engaging
            </p>
          </div>

          {/* Click Action (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Click Action / Route (Optional)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <LinkIcon className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={clickAction}
                onChange={(e) => setClickAction(e.target.value)}
                placeholder="/orders or /products/electronics"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Where to navigate when the user taps the notification
            </p>
          </div>

          {/* Custom Data (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Custom Data (Optional)
            </label>
            <textarea
              value={customData}
              onChange={(e) => setCustomData(e.target.value)}
              placeholder='{"key": "value", "order_id": "12345"}'
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              Valid JSON object for additional data
            </p>
          </div>

          {/* Preview */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-xs font-medium text-gray-700 mb-3">PREVIEW</p>
            <div className="bg-white border border-gray-300 rounded-lg p-4 shadow-sm">
              <div className="flex items-start space-x-3">
                <div className="shrink-0">
                  <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white text-xs font-bold">LMD</span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900">
                    {title || 'Notification Title'}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {body || 'Your notification message will appear here'}
                  </p>
                  {imageUrl && (
                    <div className="mt-2">
                      <img
                        src={imageUrl}
                        alt="Notification"
                        className="h-32 w-auto rounded object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-2">now</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-linear-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send Notification
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

