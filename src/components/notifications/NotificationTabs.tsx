'use client';

import React, { useState } from 'react';
import { Bell, Mail, Plus } from 'lucide-react';
import CreateNotificationForm from './CreateNotificationForm';
import CreateEmailNotificationForm from './CreateEmailNotificationForm';

type TabType = 'notification' | 'email';

interface NotificationTabsProps {
  onSuccess?: (data: any) => void;
  onClose?: () => void;
}

const NotificationTabs: React.FC<NotificationTabsProps> = ({ onSuccess, onClose }) => {
  const [activeTab, setActiveTab] = useState<TabType>('notification');

  const tabs = [
    {
      id: 'notification' as TabType,
      label: 'Notification Only',
      icon: Bell,
      description: 'Send in-app notification only'
    },
    {
      id: 'email' as TabType,
      label: 'Email + Notification',
      icon: Mail,
      description: 'Send both email and in-app notification'
    }
  ];

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-4 py-5 sm:p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-6">
          Create New Communication
        </h3>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group inline-flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                    isActive
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon
                    className={`-ml-0.5 mr-2 h-5 w-5 ${
                      isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                    }`}
                  />
                  <div className="text-left">
                    <div>{tab.label}</div>
                    <div className={`text-xs ${isActive ? 'text-blue-500' : 'text-gray-400'}`}>
                      {tab.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'notification' && (
            <div>
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                <div className="flex">
                  <Bell className="h-5 w-5 text-blue-400 mt-0.5 mr-2" />
                  <div>
                    <h4 className="text-sm font-medium text-blue-800">In-App Notification</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      This will create a notification that appears in the recipient's notification panel within the application.
                    </p>
                  </div>
                </div>
              </div>
              <CreateNotificationForm onSuccess={onSuccess} onClose={onClose} />
            </div>
          )}

          {activeTab === 'email' && (
            <div>
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                <div className="flex">
                  <Mail className="h-5 w-5 text-green-400 mt-0.5 mr-2" />
                  <div>
                    <h4 className="text-sm font-medium text-green-800">Email + Notification</h4>
                    <p className="text-sm text-green-700 mt-1">
                      This will send both an email via Brevo and create an in-app notification for the recipient.
                    </p>
                  </div>
                </div>
              </div>
              <CreateEmailNotificationForm onSuccess={onSuccess} onClose={onClose} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationTabs;
