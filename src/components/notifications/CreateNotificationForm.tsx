'use client';

import React, { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';
import { useNotifications } from '@/contexts/NotificationContext';
import { CreateNotificationRequest } from '@/types/notification';
import RecipientSelector from './RecipientSelector';

interface CreateNotificationFormProps {
  onSuccess?: (data: any) => void;
  onClose?: () => void;
}

const CreateNotificationForm: React.FC<CreateNotificationFormProps> = ({ onSuccess, onClose }) => {
  const { createNotification } = useNotifications();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState<CreateNotificationRequest>({
    title: '',
    message: '',
    type: 'info',
    priority: 'medium',
    recipient_type: 'admin',
    recipient_id: '',
    action_url: '',
    action_text: '',
    expires_at: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
      // Clear recipient_id when recipient_type changes
      ...(name === 'recipient_type' && { recipient_id: '' }),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.message.trim()) {
      setError('Title and message are required');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      console.log('Creating notification with data:', formData);
      const result = await createNotification({
        ...formData,
        recipient_id: formData.recipient_type === 'all' ? undefined : formData.recipient_id,
        expires_at: formData.expires_at || undefined,
      });
      
      console.log('Notification created successfully:', result);
      setSuccess('Notification created successfully!');
      
      // Call onSuccess callback if provided
      if (onSuccess) {
        onSuccess(result);
      }
      
      // Reset form
      setFormData({
        title: '',
        message: '',
        type: 'info',
        priority: 'medium',
        recipient_type: 'admin',
        recipient_id: '',
        action_url: '',
        action_text: '',
        expires_at: '',
      });
    } catch (error) {
      console.error('Failed to create notification:', error);
      setError(error instanceof Error ? error.message : 'Failed to create notification');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">
          Create New Notification
        </h3>

        {/* Success Message */}
        {success && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
            <div className="text-sm text-green-800">{success}</div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="text-sm text-red-800">{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Title *
            </label>
            <input
              type="text"
              name="title"
              id="title"
              value={formData.title}
              onChange={handleInputChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Enter notification title"
            />
          </div>

          {/* Message */}
          <div>
            <label htmlFor="message" className="block text-sm font-medium text-gray-700">
              Message *
            </label>
            <textarea
              name="message"
              id="message"
              rows={4}
              value={formData.message}
              onChange={handleInputChange}
              required
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              placeholder="Enter notification message"
            />
          </div>

          {/* Type and Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700">
                Type
              </label>
              <select
                name="type"
                id="type"
                value={formData.type}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
                <option value="system">System</option>
              </select>
            </div>

            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-gray-700">
                Priority
              </label>
              <select
                name="priority"
                id="priority"
                value={formData.priority}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          {/* Recipient Type */}
          <div>
            <label htmlFor="recipient_type" className="block text-sm font-medium text-gray-700">
              Recipient Type
            </label>
            <select
              name="recipient_type"
              id="recipient_type"
              value={formData.recipient_type}
              onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            >
              <option value="admin">Admin</option>
              <option value="seller">Seller</option>
              <option value="customer">Customer</option>
              <option value="all">All Users</option>
              <option value="public">Public</option>
            </select>
          </div>

          {/* Recipient Selection (if not 'all' or 'public') */}
          {formData.recipient_type !== 'all' && formData.recipient_type !== 'public' && (
            <div>
              <label htmlFor="recipient_id" className="block text-sm font-medium text-gray-700">
                Select Recipient
              </label>
              <RecipientSelector
                selectedRecipient={formData.recipient_id || ''}
                onRecipientChange={(recipientId) => {
                  setFormData(prev => ({
                    ...prev,
                    recipient_id: recipientId,
                  }));
                }}
                recipientType={formData.recipient_type as 'customer' | 'seller' | 'admin'}
                placeholder={`Search and select a ${formData.recipient_type}...`}
                className="mt-1"
              />
              <p className="mt-1 text-xs text-gray-500">
                Leave empty to send to all recipients of the selected type
              </p>
            </div>
          )}

          {/* Action URL and Text */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="action_url" className="block text-sm font-medium text-gray-700">
                Action URL
              </label>
              <input
                type="url"
                name="action_url"
                id="action_url"
                value={formData.action_url}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="https://example.com"
              />
            </div>

            <div>
              <label htmlFor="action_text" className="block text-sm font-medium text-gray-700">
                Action Text
              </label>
              <input
                type="text"
                name="action_text"
                id="action_text"
                value={formData.action_text}
                onChange={handleInputChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                placeholder="View Details"
              />
            </div>
          </div>

          {/* Expires At */}
          <div>
            <label htmlFor="expires_at" className="block text-sm font-medium text-gray-700">
              Expires At
            </label>
            <input
              type="datetime-local"
              name="expires_at"
              id="expires_at"
              value={formData.expires_at}
              onChange={handleInputChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">
              Leave empty for notifications that don't expire
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-3">
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !formData.title.trim() || !formData.message.trim()}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Notification
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateNotificationForm;
