'use client';

import { useState, useEffect } from 'react';
import {
  Smartphone,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Loader2,
  User,
  Mail,
  Phone,
  Globe,
  Tablet,
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { getAllFCMTokens, FCMToken } from '@/lib/api/fcm';

interface FCMTokensTableProps {
  onRefresh?: () => void;
}

export default function FCMTokensTable({ onRefresh }: FCMTokensTableProps) {
  const [tokens, setTokens] = useState<FCMToken[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeOnly, setActiveOnly] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  });
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  useEffect(() => {
    fetchTokens();
  }, [pagination.page, pagination.limit, activeOnly]);

  const fetchTokens = async () => {
    try {
      setLoading(true);
      const response = await getAllFCMTokens(
        pagination.page,
        pagination.limit,
        activeOnly
      );
      setTokens(response.tokens);
      setPagination({
        ...pagination,
        total: response.pagination.total,
        totalPages: response.pagination.totalPages,
      });
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch FCM tokens:', error);
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    fetchTokens();
    onRefresh?.();
  };

  const handleCopyToken = (token: string) => {
    navigator.clipboard.writeText(token);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType?.toLowerCase()) {
      case 'ios':
        return <Smartphone className="h-4 w-4 text-blue-600" />;
      case 'android':
        return <Smartphone className="h-4 w-4 text-green-600" />;
      case 'web':
        return <Globe className="h-4 w-4 text-purple-600" />;
      default:
        return <Tablet className="h-4 w-4 text-gray-600" />;
    }
  };

  const getDeviceBadge = (deviceType: string) => {
    const type = deviceType?.toLowerCase() || 'unknown';
    const colors: Record<string, string> = {
      ios: 'bg-blue-100 text-blue-800',
      android: 'bg-green-100 text-green-800',
      web: 'bg-purple-100 text-purple-800',
    };
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          colors[type] || 'bg-gray-100 text-gray-800'
        }`}
      >
        {getDeviceIcon(deviceType)}
        <span className="ml-1 capitalize">{type}</span>
      </span>
    );
  };

  const filteredTokens = tokens.filter((token) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      token.user_name?.toLowerCase().includes(search) ||
      token.user_email?.toLowerCase().includes(search) ||
      token.user_phone?.toLowerCase().includes(search) ||
      token.token?.toLowerCase().includes(search) ||
      token.user_id?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="bg-white shadow rounded-lg">
      <div className="px-6 py-5 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">
            Customer FCM Tokens
          </h3>
          <button
            onClick={handleRefresh}
            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>

        {/* Search and Filter */}
        <div className="flex items-center space-x-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, phone, or token..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(e) => {
                setActiveOnly(e.target.checked);
                setPagination({ ...pagination, page: 1 });
              }}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Active only</span>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      ) : filteredTokens.length === 0 ? (
        <div className="text-center py-12">
          <Smartphone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            {searchTerm
              ? 'No tokens found matching your search'
              : 'No FCM tokens found'}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Device
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    FCM Token
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Used
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredTokens.map((token, index) => (
                  <tr
                    key={`${token.user_id}-${token.token}-${index}`}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {token.user_name || 'Unknown User'}
                          </div>
                          <div className="text-sm text-gray-500 space-y-1">
                            {token.user_email && (
                              <div className="flex items-center">
                                <Mail className="h-3 w-3 mr-1" />
                                {token.user_email}
                              </div>
                            )}
                            {token.user_phone && (
                              <div className="flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {token.user_phone}
                              </div>
                            )}
                          </div>
                          <div className="text-xs text-gray-400 mt-1 flex items-center space-x-2">
                            <span>ID: {token.user_id?.substring(0, 8)}...</span>
                            {token.user_role && (
                              <span className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                                {token.user_role}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getDeviceBadge(token.device_type)}
                      {token.device_id && (
                        <div className="text-xs text-gray-500 mt-1 font-mono">
                          {token.device_id.substring(0, 12)}...
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2 max-w-md">
                        <code className="text-xs text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded truncate flex-1">
                          {token.token?.substring(0, 40)}...
                        </code>
                        <button
                          onClick={() => handleCopyToken(token.token)}
                          className="flex-shrink-0 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                          title="Copy token"
                        >
                          {copiedToken === token.token ? (
                            <Check className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {token.is_active ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <XCircle className="h-3 w-3 mr-1" />
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {token.last_used ? (
                        <div>
                          <p>{format(new Date(token.last_used), 'MMM dd, yyyy')}</p>
                          <p className="text-xs text-gray-400">
                            {formatDistanceToNow(new Date(token.last_used), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      ) : (
                        <span className="text-gray-400">Never</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {token.created_at ? (
                        <div>
                          <p>{format(new Date(token.created_at), 'MMM dd, yyyy')}</p>
                          <p className="text-xs text-gray-400">
                            {formatDistanceToNow(new Date(token.created_at), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">
                  {(pagination.page - 1) * pagination.limit + 1}
                </span>{' '}
                to{' '}
                <span className="font-medium">
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}
                </span>{' '}
                of <span className="font-medium">{pagination.total}</span> tokens
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() =>
                    setPagination({ ...pagination, page: pagination.page - 1 })
                  }
                  disabled={pagination.page === 1}
                  className="p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm text-gray-700">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  onClick={() =>
                    setPagination({ ...pagination, page: pagination.page + 1 })
                  }
                  disabled={pagination.page >= pagination.totalPages}
                  className="p-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

