'use client';

import React, { useState, useEffect } from 'react';
import { CalendarIcon, Filter, Package, User, Clock, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { centsToINR, formatINR, getUserFullName, UnpaidOrder, UnpaidOrdersResponse } from '../../types/payout';
import { apiRequest, API_CONFIG } from '../../config/api';

interface UnpaidOrdersTableProps {
  vendorStoreId: string;
}

// Helper function to convert Decimal128 to displayable amount
const formatDecimalAmount = (amount: number | { $numberDecimal: string } | null | undefined): string => {
  try {
    let numericAmount: number;
    
    if (amount === null || amount === undefined) {
      numericAmount = 0;
    } else if (typeof amount === 'number') {
      numericAmount = amount;
    } else if (amount && typeof amount === 'object' && '$numberDecimal' in amount) {
      numericAmount = parseFloat(amount.$numberDecimal);
    } else {
      numericAmount = 0;
    }
    
    return formatINR(numericAmount);
  } catch (error) {
    console.error('Error formatting amount:', error);
    return formatINR(0);
  }
};

const UnpaidOrdersTable: React.FC<UnpaidOrdersTableProps> = ({ vendorStoreId }) => {
  const [unpaidOrders, setUnpaidOrders] = useState<UnpaidOrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    page: 1,
    limit: 10
  });
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

  const fetchUnpaidOrders = async () => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = new URLSearchParams();
      if (filters.start_date) queryParams.append('start_date', filters.start_date);
      if (filters.end_date) queryParams.append('end_date', filters.end_date);
      queryParams.append('page', filters.page.toString());
      queryParams.append('limit', filters.limit.toString());

      // Use the apiRequest function with proper authentication
      const response = await apiRequest<UnpaidOrdersResponse>(
        `${API_CONFIG.ENDPOINTS.RETAIL.PAYOUTS.UNPAID_ORDERS(vendorStoreId)}?${queryParams}`
      ) as any; // Type assertion to handle backend response structure

      // Handle the actual API response structure
      if (response.status === 'success' && response.data) {
        setUnpaidOrders(response.data);
      } else {
        throw new Error(response.message || 'Failed to fetch unpaid orders');
      }
    } catch (err) {
      console.error('Error fetching unpaid orders:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
      
      // Fallback to mock data for development
      const mockUnpaidOrders: UnpaidOrdersResponse = {
        orders: [
          {
            order_id: 'order1',
            order_number: 'LMD20241101001',
            customer: {
              _id: 'customer1',
              firstName: 'John',
              lastName: 'Doe',
              email: 'john@example.com'
            },
            vendor_order: {
              vendor_store_id: vendorStoreId,
              vendor_order_number: 'VO20241101001',
              status: 'delivered',
              payout_status: 'pending',
              subtotal: { $numberDecimal: '2500.00' },
              shipping_amount: { $numberDecimal: '0.00' },
              total_amount: { $numberDecimal: '2500.00' },
              actual_delivery_date: '2024-11-15T10:30:00Z',
              updated_at: '2024-11-01T09:00:00Z'
            },
            created_at: '2024-11-01T09:00:00Z',
            updated_at: '2024-11-15T10:30:00Z'
          },
          {
            order_id: 'order2',
            order_number: 'LMD20241101002',
            customer: {
              _id: 'customer2',
              firstName: 'Jane',
              lastName: 'Smith',
              email: 'jane@example.com'
            },
            vendor_order: {
              vendor_store_id: vendorStoreId,
              vendor_order_number: 'VO20241101002',
              status: 'delivered',
              payout_status: 'pending',
              subtotal: { $numberDecimal: '1800.00' },
              shipping_amount: { $numberDecimal: '0.00' },
              total_amount: { $numberDecimal: '1800.00' },
              actual_delivery_date: '2024-11-14T15:45:00Z',
              updated_at: '2024-11-02T11:30:00Z'
            },
            created_at: '2024-11-02T11:30:00Z',
            updated_at: '2024-11-14T15:45:00Z'
          }
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          pages: 1
        }
      };
      setUnpaidOrders(mockUnpaidOrders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnpaidOrders();
  }, [vendorStoreId, filters]);

  const handleDateChange = (field: 'start_date' | 'end_date', date: Date | undefined) => {
    setFilters(prev => ({
      ...prev,
      [field]: date ? format(date, 'yyyy-MM-dd') : '',
      page: 1 // Reset to first page when filters change
    }));
    if (field === 'start_date') setShowStartDatePicker(false);
    if (field === 'end_date') setShowEndDatePicker(false);
  };

  const handlePageChange = (newPage: number) => {
    setFilters(prev => ({ ...prev, page: newPage }));
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    switch (status) {
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'confirmed':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      case 'processing':
        return `${baseClasses} bg-purple-100 text-purple-800`;
      case 'shipped':
        return `${baseClasses} bg-indigo-100 text-indigo-800`;
      case 'delivered':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'cancelled':
        return `${baseClasses} bg-red-100 text-red-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getPayoutStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
    
    switch (status) {
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'paid':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'failed':
        return `${baseClasses} bg-red-100 text-red-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Unpaid Orders</h3>
          <p className="text-sm text-gray-600">
            Orders that are delivered and ready for payout
          </p>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-2 text-sm text-gray-600">Loading unpaid orders...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Unpaid Orders</h3>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={fetchUnpaidOrders}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg text-black">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-medium text-gray-900">Unpaid Orders</h3>
        <p className="text-sm text-gray-600">
          Orders that are delivered and ready for payout
        </p>
      </div>
      <div className="p-6">
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center space-x-2">
            <label htmlFor="start-date" className="text-sm font-medium text-gray-700">
              Start Date:
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowStartDatePicker(!showStartDatePicker)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.start_date ? format(new Date(filters.start_date), 'MMM dd, yyyy') : 'Pick a date'}
              </button>
              {showStartDatePicker && (
                <div className="absolute z-10 mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                  <input
                    type="date"
                    value={filters.start_date}
                    onChange={(e) => handleDateChange('start_date', e.target.value ? new Date(e.target.value) : undefined)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <label htmlFor="end-date" className="text-sm font-medium text-gray-700">
              End Date:
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowEndDatePicker(!showEndDatePicker)}
                className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.end_date ? format(new Date(filters.end_date), 'MMM dd, yyyy') : 'Pick a date'}
              </button>
              {showEndDatePicker && (
                <div className="absolute z-10 mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                  <input
                    type="date"
                    value={filters.end_date}
                    onChange={(e) => handleDateChange('end_date', e.target.value ? new Date(e.target.value) : undefined)}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setFilters({ start_date: '', end_date: '', page: 1, limit: 10 })}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Clear Filters
          </button>
        </div>

        {/* Orders Table */}
        {unpaidOrders && unpaidOrders.orders.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Order Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Customer
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Vendor Order
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Payout Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Delivered Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {unpaidOrders.orders.map((order) => (
                    <tr key={order.order_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <Package className="h-5 w-5 text-blue-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {order.order_number}
                            </div>
                            <div className="text-sm text-gray-500">
                              Order ID: {order.order_id.slice(-8)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8">
                            <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                              <User className="h-4 w-4 text-gray-600" />
                            </div>
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {getUserFullName(order.customer)}
                            </div>
                            <div className="text-sm text-gray-500">
                              {order.customer.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {order.vendor_order.vendor_order_number}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {getStatusIcon(order.vendor_order.status)}
                          <span className={`ml-2 ${getStatusBadge(order.vendor_order.status)}`}>
                            {order.vendor_order.status.charAt(0).toUpperCase() + order.vendor_order.status.slice(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={getPayoutStatusBadge(order.vendor_order.payout_status)}>
                          {order.vendor_order.payout_status === 'pending' ? 'Pending Payout' :
                           order.vendor_order.payout_status === 'paid' ? 'Paid Out' :
                           order.vendor_order.payout_status === 'failed' ? 'Payout Failed' : 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatDecimalAmount(order.vendor_order.total_amount)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {order.vendor_order.actual_delivery_date
                          ? formatDate(order.vendor_order.actual_delivery_date)
                          : 'N/A'
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {unpaidOrders.pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-600">
                  Showing {((unpaidOrders.pagination.page - 1) * unpaidOrders.pagination.limit) + 1} to{' '}
                  {Math.min(unpaidOrders.pagination.page * unpaidOrders.pagination.limit, unpaidOrders.pagination.total)} of{' '}
                  {unpaidOrders.pagination.total} orders
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePageChange(filters.page - 1)}
                    disabled={filters.page <= 1}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => handlePageChange(filters.page + 1)}
                    disabled={filters.page >= unpaidOrders.pagination.pages}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-500 mb-4">
              <Filter className="h-12 w-12 mx-auto mb-4" />
              <h3 className="text-lg font-medium">No unpaid orders found</h3>
              <p className="text-sm">
                {filters.start_date || filters.end_date
                  ? 'Try adjusting your date filters'
                  : 'All orders have been paid out or are not yet ready for payout'
                }
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UnpaidOrdersTable; 