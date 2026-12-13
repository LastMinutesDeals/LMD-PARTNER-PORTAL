'use client';

import React, {
  useState,
  useEffect
} from 'react';
import {
  Search,
  Filter,
  Eye,
  Package,
  Calendar,
  DollarSign,
  User,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  ChevronDown,
  ChevronUp,
  BarChart3,
  RefreshCw,
  Download,
  CheckSquare,
  Square
} from 'lucide-react';
import Link from 'next/link';
import Loading from '@/components/ui/loading';
import { API_CONFIG, apiRequest } from '@/config/api';
import toast from 'react-hot-toast';
import { useVendorTerm } from '@/hooks/useVendorTerm';

interface OrderItem {
  item_id: string;
  product_name: string;
  product_image?: string;
  brand: string;
  variant_name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  final_price: number;
  status: string;
  tracking_number?: string;
  tracking_url?: string;
  shipped_at?: string;
  delivered_at?: string;
  vendor_store_name: string;
  vendor_order_id?: string;
}

interface VendorOrder {
  vendor_store_id: {
    _id: string;
    store_name: string;
  };
  vendor_order_number: string;
  status: string;
  subtotal: number;
  shipping_amount: number;
  total_amount: number;
  estimated_delivery_date?: string;
  actual_delivery_date?: string;
}

interface Order {
  order_id: string;
  order_number: string;
  customer: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  status: string;
  payment_status: string;
  payment_method?: string;
  order_category?: string;
  enquiry?: { status?: string; contact?: { name?: string } };
  subtotal?: number;
  tax_amount?: number;
  shipping_amount?: number;
  discount_amount?: number;
  total_amount: number;
  currency: string;
  shipping_address?: {
    name: string;
    email: string;
    phone: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  vendor_orders: VendorOrder[];
  order_items: OrderItem[];
  created_at: string;
  updated_at: string;
}

interface OrderStats {
  total_orders: number;
  today_orders: number;
  week_orders: number;
  month_orders: number;
  status_counts: Record<string, number>;
  total_revenue: number;
  avg_order_value: number;
}

interface OrdersResponse {
  status: string;
  data: {
    orders: Order[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
  message: string;
}

export default function SellerOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<OrderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [enquiryOnly, setEnquiryOnly] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set());
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const { term } = useVendorTerm();

  useEffect(() => {
    fetchOrders();
    fetchStats();
  }, [pagination.page, statusFilter, paymentStatusFilter, enquiryOnly, dateFrom, dateTo, sortBy, sortOrder]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('admin_token');
      if (!token) {
        setError('Authentication token not found');
        return;
      }

      const userData = localStorage.getItem('user_data');
      if (userData) {
        const user = JSON.parse(userData);
        if (!user.vendor_store_id) {
          setError('No vendor store associated with this account. Please contact support.');
          return;
        }
      }

      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sort_by: sortBy,
        sort_order: sortOrder
      });

      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }

      if (paymentStatusFilter !== 'all') {
        params.append('payment_status', paymentStatusFilter);
      }

      if (enquiryOnly) {
        params.append('order_category', 'price_enquiry');
      }

      if (dateFrom) {
        params.append('date_from', dateFrom);
      }

      if (dateTo) {
        params.append('date_to', dateTo);
      }

      const response = await apiRequest<OrdersResponse>(`${API_CONFIG.ENDPOINTS.RETAIL.SELLER_ORDERS}?${params}`);

      console.log('Full API response:', response);

      if (response && (response.success || (response as any).status === 'success')) {
        let ordersData, paginationData;

        if ((response as any).data?.data) {
          ordersData = (response as any).data.data.orders || [];
          paginationData = (response as any).data.data.pagination || {};
        } else if ((response as any).data) {
          ordersData = (response as any).data.orders || [];
          paginationData = (response as any).data.pagination || {};
        } else {
          ordersData = (response as any).orders || [];
          paginationData = (response as any).pagination || {};
        }

        const processedOrders = ordersData.map((order: any) => ({
          ...order,
          order_items: order.order_items || [],
          vendor_orders: order.vendor_orders || []
        }));

        setOrders(processedOrders);
        setPagination(prev => ({
          ...prev,
          total: paginationData.total || ordersData.length,
          pages: paginationData.pages || 1
        }));
      } else {
        setError(response?.message || 'Failed to fetch orders');
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const response = await apiRequest<{ status: string; data: OrderStats; message: string }>(API_CONFIG.ENDPOINTS.RETAIL.SELLER_ORDER_STATS);

      if (response && (response.success || (response as any).status === 'success')) {
        if ((response as any).data?.data) {
          setStats((response as any).data.data);
        } else if ((response as any).data) {
          setStats((response as any).data);
        } else {
          setStats(response as any);
        }
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setStatsLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      setUpdatingStatus(orderId);
      const response = await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.SELLER_VENDOR_ORDER_STATUS(orderId)}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      if (response && (response.success || (response as any).status === 'success')) {
        fetchOrders();
        fetchStats();
        toast.success(`Vendor order status updated to ${status}`);
      } else {
        throw new Error(response?.message || 'Failed to update vendor order status');
      }
    } catch (error) {
      console.error('Error updating vendor order status:', error);
      setError(error instanceof Error ? error.message : 'Failed to update vendor order status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const updateOrderItemStatus = async (orderItemId: string, status: string, trackingNumber?: string, trackingUrl?: string, notes?: string) => {
    try {
      setUpdatingStatus(orderItemId);
      const updateData: any = { status };
      if (trackingNumber) updateData.tracking_number = trackingNumber;
      if (trackingUrl) updateData.tracking_url = trackingUrl;
      if (notes) updateData.notes = notes;

      const response = await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.SELLER_ORDER_ITEM_STATUS(orderItemId)}`, {
        method: 'PUT',
        body: JSON.stringify(updateData),
      });

      if (response && (response.success || (response as any).status === 'success')) {
        if ((response.data as any)?.completion_message) {
          toast.success((response.data as any).completion_message);
        }
        fetchOrders();
        fetchStats();
      } else {
        throw new Error(response?.message || 'Failed to update order item status');
      }
    } catch (error) {
      console.error('Error updating order item status:', error);
      setError(error instanceof Error ? error.message : 'Failed to update order item status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const bulkUpdateOrderItems = async (status: string, trackingNumber?: string, trackingUrl?: string, notes?: string) => {
    if (selectedItems.size === 0) {
      setError('Please select items to update');
      return;
    }

    try {
      setBulkUpdating(true);
      const updateData: any = { status };
      if (trackingNumber) updateData.tracking_number = trackingNumber;
      if (trackingUrl) updateData.tracking_url = trackingUrl;
      if (notes) updateData.notes = notes;

      const response = await apiRequest<{ successful: number; failed: number }>(API_CONFIG.ENDPOINTS.RETAIL.SELLER_BULK_ORDER_ITEM_STATUS, {
        method: 'PUT',
        body: JSON.stringify({
          order_item_ids: Array.from(selectedItems),
          ...updateData
        }),
      });

      if (response && (response.success || (response as any).status === 'success') && response.data) {
        setSelectedItems(new Set());
        fetchOrders();
        fetchStats();
        toast.success(`Bulk update completed. ${response.data.successful} successful, ${response.data.failed} failed.`);
      } else {
        throw new Error(response?.message || 'Failed to bulk update order items');
      }
    } catch (error) {
      console.error('Error bulk updating order items:', error);
      setError(error instanceof Error ? error.message : 'Failed to bulk update order items');
    } finally {
      setBulkUpdating(false);
    }
  };

  const toggleOrderExpansion = (orderId: string) => {
    const newExpanded = new Set(expandedOrders);
    if (newExpanded.has(orderId)) {
      newExpanded.delete(orderId);
    } else {
      newExpanded.add(orderId);
    }
    setExpandedOrders(newExpanded);
  };

  const toggleItemSelection = (itemId: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  };

  const selectAllItems = () => {
    const allItemIds = orders.flatMap(order => order.order_items.map(item => item.item_id));
    setSelectedItems(new Set(allItemIds));
  };

  const clearSelection = () => {
    setSelectedItems(new Set());
  };

  const filteredOrders = orders.filter(order => {
    const customerName = `${order.customer?.firstName || ''} ${order.customer?.lastName || ''}`.toLowerCase();
    const customerEmail = order.customer?.email?.toLowerCase() || '';
    const orderNumber = order.order_number?.toLowerCase() || '';

    const matchesSearch =
      orderNumber.includes(searchTerm.toLowerCase()) ||
      customerName.includes(searchTerm.toLowerCase()) ||
      customerEmail.includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || getSellerOrderStatus(order) === statusFilter;
    const matchesPaymentStatus = paymentStatusFilter === 'all' || order.payment_status === paymentStatusFilter;

    return matchesSearch && matchesStatus && matchesPaymentStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-emerald-100 text-emerald-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'returned': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'confirmed': return <CheckCircle className="h-4 w-4" />;
      case 'processing': return <Package className="h-4 w-4" />;
      case 'shipped': return <Truck className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      case 'completed': return <CheckSquare className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      case 'returned': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'refunded': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const canUpdateStatus = (status: string) => {
    return ['pending', 'confirmed', 'processing', 'shipped', 'delivered'].includes(status);
  };

  const safeNumber = (value: any): number => {
    if (value === null || value === undefined) {
      return 0;
    }
    if (typeof value === 'object' && value.$numberDecimal) {
      return parseFloat(value.$numberDecimal);
    } else if (typeof value === 'string') {
      return parseFloat(value) || 0;
    } else if (typeof value === 'number') {
      return value;
    }
    return 0;
  };

  const getProductImageUrl = (productImage: any): string | undefined => {
    if (typeof productImage === 'string') {
      return productImage;
    } else if (productImage && typeof productImage === 'object' && productImage.url) {
      return productImage.url;
    }
    return undefined;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSellerOrderStatus = (order: Order) => {
    if (!order.vendor_orders || order.vendor_orders.length === 0) {
      return order.status;
    }
    return order.vendor_orders[0].status;
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 p-4">
        <Loading size="lg" text={`${term('ui.loading', 'Loading')} ${term('core.order_plural', 'orders')}...`} />
      </div>
    );
  }

  // --- UNIVERSAL RESPONSIVE UI RENDER ---
  return (
    <div className="space-y-6 text-gray-900 antialiased">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
            {term('ui.seller_dashboard', 'Seller Dashboard')}: {term('core.order_plural', 'Orders')}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {term('ui.sales_performance_desc', 'Review your sales performance and manage active shipments')}
          </p>
        </div>
      </div>

      {/* Stats Section - Universal Grid */}
      {stats && (
        <div className="hidden grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">

          <div className="bg-white rounded-lg shadow p-4 sm:p-6 hover:shadow-md transition-shadow">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <Package className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-xs font-medium text-gray-500">{term('ui.lifetime_orders', 'Lifetime Orders')}</p>
                <p className="text-lg sm:text-2xl font-semibold text-gray-900 leading-tight">{stats.total_orders}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6 hover:shadow-md transition-shadow">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
              <div className="p-3 bg-green-50 rounded-xl text-green-600">
                <Calendar className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-xs font-medium text-gray-500">{term('ui.active_today', 'Active Today')}</p>
                <p className="text-lg sm:text-2xl font-semibold text-gray-900 leading-tight">{stats.today_orders}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6 hover:shadow-md transition-shadow">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
              <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
                <DollarSign className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="text-center sm:text-left overflow-hidden w-full">
                <p className="text-xs font-medium text-gray-500">{term('ui.total_sales', 'Total Sales')}</p>
                <p className="text-base sm:text-xl font-semibold text-gray-900 leading-tight truncate">
                  {formatCurrency(stats.total_revenue)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6 hover:shadow-md transition-shadow">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
              <div className="p-3 bg-orange-50 rounded-xl text-orange-600">
                <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="text-center sm:text-left overflow-hidden w-full">
                <p className="text-xs font-medium text-gray-500">{term('ui.average_value', 'Average Value')}</p>
                <p className="text-base sm:text-xl font-semibold text-gray-900 leading-tight truncate">
                  {formatCurrency(stats.avg_order_value)}
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Control Panel - Search and Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-col gap-6">

          <div className="w-full">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder={term('actions.search_orders_placeholder', 'Search orders by number, customer name, or email address...')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-center gap-4">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700 whitespace-nowrap">
              <input
                type="checkbox"
                checked={enquiryOnly}
                onChange={(e) => setEnquiryOnly(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              Booking enquiries only
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">{term('ui.all_order_statuses', 'All Order Statuses')}</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">{term('ui.all_payment_statuses', 'All Payment Statuses')}</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>

            <div className="flex gap-2 w-full lg:w-auto">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="created_at">{term('ui.order_date', 'Order Date')}</option>
                <option value="total_amount">{term('ui.order_amount', 'Order Amount')}</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                {sortOrder === 'desc' ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
              </button>
              <button
                onClick={() => {
                  setSearchTerm(''); setStatusFilter('all'); setPaymentStatusFilter('all');
                  setDateFrom(''); setDateTo(''); setSortBy('created_at'); setSortOrder('desc');
                  setPagination(prev => ({ ...prev, page: 1 }));
                }}
                className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                title={term('ui.reset_filters', 'Reset All Filters')}
              >
                <RefreshCw size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Selection Actions Toolbar */}
      {selectedItems.size > 0 && (
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-600 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <CheckSquare size={20} />
            </div>
            <p className="text-sm font-medium text-gray-900">
              {selectedItems.size} {term('ui.order_items_selected', 'Order items currently selected')}
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              onChange={(e) => e.target.value && bulkUpdateOrderItems(e.target.value)}
              className="flex-1 sm:flex-none text-sm font-medium bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 outline-none cursor-pointer text-blue-700"
              disabled={bulkUpdating}
            >
              <option value="">{term('ui.update_status', 'Update Status...')}</option>
              <option value="confirmed">Confirm</option>
              <option value="processing">Process</option>
              <option value="shipped">Ship</option>
              <option value="delivered">Deliver</option>
            </select>
            <button
              onClick={clearSelection}
              className="text-sm font-medium border border-blue-200 rounded-lg px-4 py-2 hover:bg-blue-50 transition-colors text-blue-700"
            >
              {term('ui.cancel', 'Cancel')}
            </button>
          </div>
        </div>
      )}

      {/* Main Order Table Container */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
          <table className="min-w-[1150px] w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr className="text-xs font-medium text-gray-500">
                <th className="px-5 py-3 text-left font-medium">
                  <button onClick={selectAllItems} className="flex items-center gap-2 hover:text-blue-600 transition-colors">
                    <Square size={16} /> {term('ui.order_identifier', 'Order Identifier')}
                  </button>
                </th>
                <th className="px-5 py-3 text-left font-medium">{term('ui.customer_profile', 'Customer Profile')}</th>
                <th className="px-5 py-3 text-left font-medium">{term('ui.order_status', 'Order Status')}</th>
                <th className="px-5 py-3 text-left font-medium">{term('ui.payment_status', 'Payment Status')}</th>
                <th className="px-5 py-3 text-left font-medium">{term('ui.order_value', 'Order Value')}</th>
                <th className="px-5 py-3 text-left font-medium">{term('ui.timestamp', 'Timestamp')}</th>
                <th className="px-5 py-3 text-right font-medium">{term('ui.details', 'Details')}</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <React.Fragment key={order.order_id}>

                  <tr className="hover:bg-gray-50 transition-all duration-200 group">
                    <td className="px-5 py-4 align-middle">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => toggleOrderExpansion(order.order_id)}
                          className="p-2 rounded-md bg-gray-50 text-gray-400 group-hover:bg-gray-100 group-hover:text-gray-900 group-hover:rotate-180 transition-all duration-300"
                        >
                          {expandedOrders.has(order.order_id) ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </button>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{order.order_number}</p>
                          {order.order_category === 'price_enquiry' && (
                            <span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 capitalize">
                              Enquiry · {(order.enquiry?.status || 'received').replace('_', ' ')}
                            </span>
                          )}
                          <p className="mt-0.5 text-xs text-gray-500">
                            {order.order_items.length} {order.order_items.length === 1 ? 'item' : term('ui.shipment_items', 'items')}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 align-middle">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900">
                          {order.customer?.firstName} {order.customer?.lastName}
                        </span>
                        <span className="text-xs text-gray-500">
                          {order.customer?.email}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4 align-middle">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(getSellerOrderStatus(order))}`}>
                        <span className="mr-2">{getStatusIcon(getSellerOrderStatus(order))}</span>
                        {term(`ui.status_${getSellerOrderStatus(order).toLowerCase()}`, getSellerOrderStatus(order))}
                      </span>
                    </td>

                    <td className="px-5 py-4 align-middle">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${getPaymentStatusColor(order.payment_status)}`}>
                        {term(`ui.status_${order.payment_status.toLowerCase()}`, order.payment_status)}
                      </span>
                    </td>

                    <td className="px-5 py-4 align-middle text-sm font-semibold text-gray-900 tabular-nums">
                      {formatCurrency(safeNumber(order.total_amount))}
                    </td>

                    <td className="px-5 py-4 align-middle text-sm text-gray-500">
                      {formatDate(order.created_at)}
                    </td>

                    <td className="px-5 py-4 align-middle text-right">
                      <Link
                        href={`/seller/orders/${order.order_id}`}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye size={18} />
                      </Link>
                    </td>
                  </tr>

                  {/* RESTORED EXPANDED VIEW LOGIC */}
                  {expandedOrders.has(order.order_id) && (
                    <tr className="bg-gray-50/40">
                      <td colSpan={7} className="px-6 py-6 border-l-4 border-gray-200 animate-in fade-in duration-300">
                        <div className="max-w-6xl space-y-6">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-semibold text-gray-800">
                              {term('ui.package_breakdown', 'Package Breakdown: SKU & Manifest')}
                            </h4>
                            <button
                              onClick={selectAllItems}
                              className="text-xs font-semibold text-blue-600 hover:text-blue-800 underline"
                            >
                              {term('ui.select_all_in_order', 'Select all items in this order')}
                            </button>
                          </div>

                          <div className="grid grid-cols-1 gap-4">
                            {order.order_items.map((item) => (
                              <div
                                key={item.item_id}
                                className="bg-white rounded-lg border border-gray-200 p-4 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:border-gray-300 transition-colors"
                              >
                                <div className="flex items-center gap-6 flex-1">
                                  <input
                                    type="checkbox"
                                    checked={selectedItems.has(item.item_id)}
                                    onChange={() => toggleItemSelection(item.item_id)}
                                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer transition-all"
                                  />

                                  <div className="flex items-center gap-5">
                                    {getProductImageUrl(item.product_image) ? (
                                      <img
                                        src={getProductImageUrl(item.product_image)}
                                        className="w-16 h-16 object-cover rounded-lg bg-gray-50 p-1 border"
                                      />
                                    ) : (
                                      <div className="w-16 h-16 bg-gray-100 flex items-center justify-center rounded-lg border border-dashed text-[10px] font-semibold text-gray-500">
                                        NO MEDIA
                                      </div>
                                    )}

                                    <div className="space-y-1">
                                      <p className="font-semibold text-gray-900 text-sm leading-none">
                                        {item.product_name}
                                      </p>
                                      <p className="text-xs font-medium text-gray-600">
                                        {item.variant_name} <span className="mx-2 opacity-30">|</span>{' '}
                                        <span className="text-blue-600">SKU: {item.sku}</span>
                                      </p>
                                      <div className="flex items-center gap-3 mt-3">
                                        <span className="text-xs font-semibold px-2 py-1 bg-gray-100 rounded-md text-gray-700">
                                          {item.quantity} Units
                                        </span>
                                        <span className="text-xs font-semibold text-gray-900">
                                          @{formatCurrency(safeNumber(item.unit_price))}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between w-full md:w-auto gap-8 border-t md:border-none pt-4 md:pt-0">
                                  <div className="text-right">
                                    <p className="text-sm font-medium text-gray-900">
                                      {formatCurrency(safeNumber(item.total_price))}
                                    </p>
                                    <span
                                      className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full capitalize ${getStatusColor(item.status)}`}
                                    >
                                      {item.status}
                                    </span>
                                  </div>

                                  {canUpdateStatus(item.status) && (
                                    <div className="relative group">
                                      <select
                                        value={item.status}
                                        onChange={(e) => updateOrderItemStatus(item.item_id, e.target.value)}
                                        disabled={updatingStatus === item.item_id}
                                        className="text-xs font-semibold border border-gray-300 rounded-md px-3 py-2 bg-white outline-none focus:ring-blue-500 focus:border-blue-500 transition-all appearance-none pr-10 min-w-[140px]"
                                      >
                                        <option value="pending">PENDING</option>
                                        <option value="confirmed">CONFIRMED</option>
                                        <option value="processing">PROCESSING</option>
                                        <option value="shipped">SHIPPED</option>
                                        <option value="delivered">DELIVERED</option>
                                        <option value="cancelled">CANCELLED</option>
                                      </select>
                                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none group-focus-within:text-blue-600" size={16} />
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Universal Pagination */}
        {pagination.pages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                disabled={pagination.page === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                disabled={pagination.page === pagination.pages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>

            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing{' '}
                  <span className="font-medium">
                    {pagination.total > 0 ? ((pagination.page - 1) * pagination.limit) + 1 : 0}
                  </span>{' '}
                  to{' '}
                  <span className="font-medium">
                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                  </span>{' '}
                  of{' '}
                  <span className="font-medium">{pagination.total}</span>{' '}
                  results
                </p>
              </div>

              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                    disabled={pagination.page === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Previous</span>
                    <ChevronDown className="rotate-90" size={18} />
                  </button>

                  {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                    let pageNum;
                    if (pagination.pages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.pages - 2) {
                      pageNum = pagination.pages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }

                    if (pageNum < 1 || pageNum > pagination.pages) return null;

                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          pageNum === pagination.page
                            ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                    disabled={pagination.page === pagination.pages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className="sr-only">Next</span>
                    <ChevronUp className="rotate-90" size={18} />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}