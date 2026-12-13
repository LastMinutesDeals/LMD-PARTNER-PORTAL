'use client';

import { useState, useEffect } from 'react';
import {
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Eye,
  Plus,
  FileText,
  Store,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import Link from 'next/link';

interface SellerDashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  lowStockProducts: number;
  pendingDocuments: number;
  orderGrowth: number;
  revenueGrowth: number;
  recentOrders: Array<{
    id: string;
    customer: string;
    amount: number;
    status: string;
    date: string;
  }>;
}

export default function SellerDashboard() {
  const [stats, setStats] = useState<SellerDashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockProducts: 0,
    pendingDocuments: 0,
    orderGrowth: 0,
    revenueGrowth: 0,
    recentOrders: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // INR Currency formatting function
  const formatINR = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // FIX 1: Use the correct token key for seller (not admin_token)
      const token = localStorage.getItem('seller_token') || localStorage.getItem('admin_token');

      if (!token) {
        throw new Error('No authentication token found. Please log in again.');
      }

      const apiBaseUrl = '';
      const url = `${apiBaseUrl}/lmd/api/v1/retail/dashboard/seller`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      // FIX 2: Show the actual HTTP status code in the error message
      if (!response.ok) {
        let errorMessage = '';
        try {
          const errData = await response.json();
          errorMessage = errData.message || errData.error || '';
        } catch {
          // response body wasn't JSON
        }
        throw new Error(
          `API Error ${response.status} (${response.statusText})${errorMessage ? ': ' + errorMessage : ''} — URL: ${url}`
        );
      }

      const data = await response.json();

      if (data.status === 'success') {
        setStats(data.data);
      } else {
        throw new Error(data.message || 'API returned a non-success status');
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData();
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const statCards = [
    {
      name: 'Total Properties',
      value: stats.totalProducts.toString(),
      icon: Package,
      change: null,
      href: '/seller/products',
      color: 'bg-blue-100',
    },
    {
      name: 'Total Bookings',
      value: stats.totalOrders.toString(),
      icon: ShoppingCart,
      change: stats.orderGrowth,
      href: '/seller/orders',
      color: 'bg-green-100',
    },
    {
      name: 'Booking Value',
      value: formatINR(stats.totalRevenue),
      icon: DollarSign,
      change: stats.revenueGrowth,
      href: '/seller/analytics',
      color: 'bg-purple-100',
    },
    {
      name: 'Pending Bookings',
      value: stats.pendingOrders.toString(),
      icon: ShoppingCart,
      change: null,
      href: '/seller/orders',
      color: 'bg-yellow-100',
    },
    {
      name: 'Low Availability',
      value: stats.lowStockProducts.toString(),
      icon: AlertTriangle,
      change: null,
      href: '/seller/products',
      color: 'bg-red-100',
    },
    {
      name: 'Pending Documents',
      value: stats.pendingDocuments.toString(),
      icon: FileText,
      change: null,
      href: '/seller/documents',
      color: 'bg-indigo-100',
    },
  ];

  const quickActions = [
    {
      name: 'View Properties',
      description: 'Browse and manage your properties',
      icon: Eye,
      href: '/seller/products',
      color: 'bg-blue-100 text-blue-600',
    },
    {
      name: 'Add Property',
      description: 'Create a new property listing',
      icon: Plus,
      href: '/seller/products/add',
      color: 'bg-green-100 text-green-600',
    },
    {
      name: 'Manage Business',
      description: 'Update your business information',
      icon: Store,
      href: '/seller/store',
      color: 'bg-purple-100 text-purple-600',
    },
    {
      name: 'Upload Documents',
      description: 'Submit required documents',
      icon: FileText,
      href: '/seller/documents',
      color: 'bg-yellow-100 text-yellow-600',
    },
  ];

  const recentOrders = stats.recentOrders || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-black">Partner Dashboard</h1>
          <p className="mt-1 text-sm text-black">
            Welcome back! Here's what's happening with your properties today.
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading dashboard</h3>
              {/* FIX 3: Show full error detail so it's easy to debug */}
              <div className="mt-2 text-sm text-red-700 font-mono break-all">{error}</div><button className="mt-2 rounded bg-red-600 px-4 py-2 text-white" onClick={loadDashboardData}>Try again</button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <Link
            key={stat.name}
            href={stat.href}
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow"
          >
            <div className="p-5">
              <div className="flex flex-row items-start justify-start gap-10">
                <div className="flex-shrink-0">
                  <stat.icon className={`h-6 w-6 ${stat.color} text-black p-1 rounded-lg`} />
                </div>
                <div className="pl-3">
                  <dl>
                    <dt className="text-sm font-medium text-black truncate">
                      {stat.name}
                    </dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-black">
                        {error || loading ? "—" : stat.value}
                      </div>
                      {stat.change !== null && <div className={`ml-2 flex items-baseline text-sm font-semibold ${stat.change >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                        {Math.abs(stat.change) > 5 && (
                          stat.change >= 0 ? (
                            <TrendingUp className="self-center flex-shrink-0 h-4 w-4" />
                          ) : (
                            <TrendingDown className="self-center flex-shrink-0 h-4 w-4" />
                          )
                        )}
                        <span className="sr-only">
                          {stat.change >= 0 ? 'Increased' : 'Decreased'} by
                        </span>
                        {Math.abs(stat.change).toFixed(1)}%
                      </div>}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-medium text-black mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              href={action.href}
              className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow"
            >
              <div className="flex items-center">
                <div className={`p-2 rounded-lg ${action.color}`}>
                  <action.icon className="h-6 w-6" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-black">
                    {action.name}
                  </h3>
                  <p className="text-sm text-black">
                    {action.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Bookings */}
      <div>
        <h2 className="text-lg font-medium text-black mb-4">Recent Bookings</h2>
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            {recentOrders.length === 0 ? (
              <p className="text-sm text-black">No recent orders found.</p>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order, index) => (
                  <div key={`${order.id}-${index}`} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <ShoppingCart className="h-4 w-4 text-blue-600" />
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-black">{order.id}</p>
                        <p className="text-sm text-black">{order.customer}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-black">{formatINR(order.amount)}</p>
                      <p className="text-sm text-black">{order.date}</p>
                    </div>
                    <div className="flex items-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          order.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                            'bg-green-100 text-green-800'
                        }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4">
              <Link
                href="/seller/orders"
                className="text-sm font-medium text-blue-600 hover:text-blue-500"
              >
                View all orders →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {stats.lowStockProducts > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Low Stock Alert</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  You have {stats.lowStockProducts} product{stats.lowStockProducts > 1 ? 's' : ''} with low stock.{' '}
                  <Link href="/seller/products" className="font-medium underline hover:text-yellow-600">
                    Update inventory →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {stats.pendingDocuments > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <FileText className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Document Verification Required</h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>
                  You have {stats.pendingDocuments} document{stats.pendingDocuments > 1 ? 's' : ''} pending verification.{' '}
                  <Link href="/seller/documents" className="font-medium underline hover:text-blue-600">
                    Upload documents →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}