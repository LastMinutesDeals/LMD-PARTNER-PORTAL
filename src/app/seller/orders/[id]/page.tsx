'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft,
  Package,
  User,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Edit,
  Save,
  X,
  CheckSquare
} from 'lucide-react';
import Link from 'next/link';
import Loading from '@/components/ui/loading';
import { API_CONFIG, apiRequest } from '@/config/api';
import toast from 'react-hot-toast';
import EnquiryPanel, { EnquiryData } from '@/components/EnquiryPanel';
import SellerOrderTrackingManagement from '@/components/SellerOrderTrackingManagement';
import VendorPaymentProcessing from '@/components/VendorPaymentProcessing';

interface OrderItem {
  item_id: string;
  product_name: string;
  product_image?: {
    url: string;
    is_primary: boolean;
    _id: string;
  };
  brand: string;
  variant_name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  variant_price?: number | null;
  total_price: number;
  final_price: number;
  status: string;
  tracking_number?: string;
  tracking_url?: string;
  shipped_at?: string;
  delivered_at?: string;
  notes?: string;
  vendor_store_name: string;
  vendor_order_id?: string;
  booking_dates?: { check_in_date?: string; check_out_date?: string } | null;
}

interface VendorOrder {
  _id: string;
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
  _id: string;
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
  payment_method: string;
  payment_transaction_id?: string;
  subtotal: number;
  tax_amount: number;
  shipping_amount: number;
  discount_amount: number;
  total_amount: number;
  currency: string;
  shipping_address: {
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
  billing_address?: {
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
  order_category?: string;
  enquiry?: EnquiryData;
  vendor_order?: VendorOrder; // Single vendor order for details
  vendor_orders?: VendorOrder[]; // Multiple vendor orders for list
  notes?: string;
  estimated_delivery_date?: string;
  actual_delivery_date?: string;
  created_at: string;
  updated_at: string;
}

interface OrderDetailsResponse {
  status: string;
  data: Order & {
    order_items: OrderItem[];
  };
  message: string;
}

export default function OrderDetails() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  
  // Debug logging for orderItems
  useEffect(() => {
    console.log('orderItems state changed:', orderItems);
    console.log('orderItems length:', orderItems?.length);
    console.log('orderItems is array:', Array.isArray(orderItems));
  }, [orderItems]);

  // Debug logging for order state changes
  useEffect(() => {
    console.log('Order state changed:', order);
    if (order) {
      console.log('Order status:', order.status);
      console.log('Vendor order (single):', order.vendor_order);
      console.log('Vendor orders (array):', order.vendor_orders);
      console.log('Current vendor order:', getVendorOrder());
      console.log('Current seller order status:', getSellerOrderStatus());
      console.log('Vendor order delivery date:', getVendorOrder()?.actual_delivery_date);
      console.log('Vendor order estimated delivery date:', getVendorOrder()?.estimated_delivery_date);
    }
  }, [order]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [editingTracking, setEditingTracking] = useState<string | null>(null);
  const [trackingData, setTrackingData] = useState<{
    tracking_number: string;
    tracking_url: string;
    notes: string;
  }>({
    tracking_number: '',
    tracking_url: '',
    notes: ''
  });

  // Delivery date state
  const [editingDeliveryDate, setEditingDeliveryDate] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [updatingDeliveryDate, setUpdatingDeliveryDate] = useState(false);

  // Payment processing state
  const [showPaymentProcessing, setShowPaymentProcessing] = useState(false);

  useEffect(() => {
    if (orderId) {
      fetchOrderDetails();
    }
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setError('Authentication token not found');
        return;
      }

      const response = await apiRequest<OrderDetailsResponse>(`${API_CONFIG.ENDPOINTS.RETAIL.SELLER_ORDER_BY_ID(orderId)}`);
      
      console.log('Order details response:', response);
      console.log('Response success:', response?.success);
      console.log('Response status:', (response as any)?.status);
      console.log('Response data:', (response as any)?.data);
      
      if (response && (response.success || (response as any).status === 'success')) {
        // Handle both possible response structures
        let orderData, orderItemsData;
        
        if ((response as any).data?.data) {
          // Nested structure: { status, data: { order, order_items } }
          orderData = (response as any).data.data;
          orderItemsData = (response as any).data.data.order_items || [];
        } else if ((response as any).data) {
          // Direct structure: { order details with order_items }
          orderData = (response as any).data;
          orderItemsData = (response as any).data.order_items || [];
        } else {
          // Fallback: response itself might be the data
          orderData = response as any;
          orderItemsData = (response as any).order_items || [];
        }
        
        console.log('Setting order:', orderData);
        console.log('Setting order items:', orderItemsData);
        console.log('Order items type:', typeof orderItemsData);
        console.log('Order items is array:', Array.isArray(orderItemsData));
        console.log('Order status in fetched data:', orderData?.status);
        console.log('Vendor orders in fetched data:', orderData?.vendor_orders);
        setOrder(orderData);
        setOrderItems(orderItemsData);
      } else {
        console.error('API returned error:', response?.message);
        setError(response?.message || 'Failed to fetch order details');
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch order details');
    } finally {
      setLoading(false);
    }
  };

  // Payment processing handlers
  const handlePaymentSuccess = async (paymentData: any) => {
    console.log('Payment processed successfully:', paymentData);
    // Refresh order details to show updated payment status
    await fetchOrderDetails();
    setShowPaymentProcessing(false);
    toast.success('Payment processed successfully!');
  };

  const canProcessPayment = () => {
    const canProcess = order?.payment_status === 'pending' && 
           (order?.payment_method === 'cod' || 
            order?.payment_method === 'cash' || 
            order?.payment_method === 'pay_at_place');
    
    // Debug logging
    console.log('Payment processing check:', {
      payment_status: order?.payment_status,
      payment_method: order?.payment_method,
      canProcess
    });
    
    return canProcess;
  };

  const updateOrderStatus = async (status: string) => {
    console.log('updateOrderStatus called with status:', status);
    console.log('Current order:', order);
    console.log('Order ID from URL params:', orderId);
    console.log('Order ID from order object:', order?.order_id);
    console.log('Order _id from order object:', order?._id);
    
    if (!order) {
      console.error('No order found, cannot update status');
      return;
    }
    
    try {
      setUpdatingStatus('order');
      const token = localStorage.getItem('admin_token');
      
      if (!token) {
        console.error('No auth token found');
        setError('Authentication token not found');
        return;
      }
      
      const requestBody = { status };
      // Use the new vendor-specific endpoint for sellers
      const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.SELLER_VENDOR_ORDER_STATUS(order.order_id)}`;
      
      console.log('Update vendor order status request body:', requestBody);
      console.log('Update vendor order status endpoint:', endpoint);
      console.log('Full API URL:', `${API_CONFIG.BASE_URL}${endpoint}`);
      console.log('Current vendor order before update:', getVendorOrder());
      console.log('Current seller order status before update:', getSellerOrderStatus());
      
      const response = await apiRequest(endpoint, {
        method: 'PUT',
        body: JSON.stringify(requestBody),
      });

      console.log('Update vendor order status response:', response);
      console.log('Update vendor order status response data:', response?.data);
      console.log('Update vendor order status response message:', response?.message);
      console.log('Current order status before update:', order.status);
      console.log('Requested status:', status);

      // Handle both possible response structures
      if (response && (response.success || (response as any).status === 'success')) {
        // Success - refresh order details
        console.log('Vendor order status update successful, refreshing details...');
        await fetchOrderDetails();
        console.log('Order details refreshed after status update');
        
        // Add a small delay to ensure state is updated
        setTimeout(() => {
          console.log('Updated order data:', order);
          console.log('Updated vendor orders:', order?.vendor_orders);
          console.log('Updated vendor order after refresh:', getVendorOrder());
          console.log('Updated seller order status after refresh:', getSellerOrderStatus());
        }, 100);
        
        setError(null);
        // Show success message with the new status
        toast.success(`Vendor order status updated successfully! Your status is now: ${status}`);
      } else {
        // Check if the message indicates success
        const message = response?.message || '';
        console.log('Response message:', message);
        if (message.toLowerCase().includes('success') || message.toLowerCase().includes('updated')) {
          // It's actually a success
          console.log('Vendor order status update successful (message-based), refreshing details...');
          await fetchOrderDetails();
          console.log('Order details refreshed after status update');
          setError(null);
          // Show success message with the new status
          toast.success(`Vendor order status updated successfully! Your status is now: ${status}`);
        } else {
          console.error('API returned error:', message);
          throw new Error(message || 'Failed to update vendor order status');
        }
      }
    } catch (error) {
      console.error('Error updating vendor order status:', error);
      setError(error instanceof Error ? error.message : 'Failed to update vendor order status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const updateOrderItemStatus = async (orderItemId: string, status: string) => {
    try {
      setUpdatingStatus(orderItemId);
      const token = localStorage.getItem('admin_token');
      
      const response = await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.SELLER_ORDER_ITEM_STATUS(orderItemId)}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });

      console.log('Update order item status response:', response);

      // Handle both possible response structures
      if (response && (response.success || (response as any).status === 'success')) {
        // Show completion message if provided
        if ((response.data as any)?.completion_message) {
          toast.success((response.data as any).completion_message);
        }
        // Success - refresh order details
        fetchOrderDetails();
        // Clear any existing error
        setError(null);
      } else {
        // Check if the message indicates success (API might return success message in error format)
        const message = response?.message || '';
        if (message.toLowerCase().includes('success') || message.toLowerCase().includes('updated')) {
          // It's actually a success, just refresh the data
          fetchOrderDetails();
          setError(null);
        } else {
          throw new Error(message || 'Failed to update order item status');
        }
      }
    } catch (error) {
      console.error('Error updating order item status:', error);
      setError(error instanceof Error ? error.message : 'Failed to update order item status');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const updateTrackingInfo = async (orderItemId: string) => {
    try {
      setUpdatingStatus(orderItemId);
      const token = localStorage.getItem('admin_token');
      
      const response = await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.SELLER_ORDER_ITEM_STATUS(orderItemId)}`, {
        method: 'PUT',
        body: JSON.stringify({
          tracking_number: trackingData.tracking_number,
          tracking_url: trackingData.tracking_url,
          notes: trackingData.notes,
        }),
      });

      console.log('Update tracking info response:', response);

      // Handle both possible response structures
      if (response && (response.success || (response as any).status === 'success')) {
        // Success - clear form and refresh order details
        setEditingTracking(null);
        setTrackingData({ tracking_number: '', tracking_url: '', notes: '' });
        fetchOrderDetails();
        setError(null);
      } else {
        // Check if the message indicates success
        const message = response?.message || '';
        if (message.toLowerCase().includes('success') || message.toLowerCase().includes('updated')) {
          // It's actually a success
          setEditingTracking(null);
          setTrackingData({ tracking_number: '', tracking_url: '', notes: '' });
          fetchOrderDetails();
          setError(null);
        } else {
          throw new Error(message || 'Failed to update tracking information');
        }
      }
    } catch (error) {
      console.error('Error updating tracking information:', error);
      setError(error instanceof Error ? error.message : 'Failed to update tracking information');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const startEditingTracking = (item: OrderItem) => {
    setEditingTracking(item.item_id);
    setTrackingData({
      tracking_number: item.tracking_number || '',
      tracking_url: item.tracking_url || '',
      notes: item.notes || ''
    });
  };

  const cancelEditingTracking = () => {
    setEditingTracking(null);
    setTrackingData({ tracking_number: '', tracking_url: '', notes: '' });
  };

  const updateDeliveryDate = async () => {
    if (!deliveryDate) {
      toast.error('Please select a delivery date');
      return;
    }

    if (!order) {
      setError('Order not found');
      return;
    }

    try {
      setUpdatingDeliveryDate(true);
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setError('Authentication token not found');
        return;
      }

      const vendorOrder = getVendorOrder();
      if (!vendorOrder) {
        setError('Vendor order not found');
        return;
      }

      await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.SELLER_VENDOR_ORDER_STATUS(order.order_id)}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          actual_delivery_date: deliveryDate
        })
      });

      toast.success('Delivery date updated successfully');
      setEditingDeliveryDate(false);
      setDeliveryDate('');
      fetchOrderDetails();
    } catch (error) {
      console.error('Error updating delivery date:', error);
      setError('Failed to update delivery date');
    } finally {
      setUpdatingDeliveryDate(false);
    }
  };

  const startEditingDeliveryDate = () => {
    const vendorOrder = getVendorOrder();
    setDeliveryDate(vendorOrder?.actual_delivery_date ? vendorOrder.actual_delivery_date.split('T')[0] : '');
    setEditingDeliveryDate(true);
  };

  const cancelEditingDeliveryDate = () => {
    setEditingDeliveryDate(false);
    setDeliveryDate('');
  };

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

  const getNextStatus = (currentStatus: string) => {
    const statusFlow = {
      'pending': 'confirmed',
      'confirmed': 'processing',
      'processing': 'shipped',
      'shipped': 'delivered',
      'delivered': 'completed'
    };
    return statusFlow[currentStatus as keyof typeof statusFlow];
  };

  const canUpdateStatus = (status: string) => {
    return ['pending', 'confirmed', 'processing', 'shipped', 'delivered'].includes(status);
  };

  // Helper function to safely convert MongoDB Decimal128 to number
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

  // Helper function to get product image URL
  const getProductImageUrl = (productImage: any): string | undefined => {
    if (typeof productImage === 'string') {
      return productImage;
    } else if (productImage && typeof productImage === 'object' && productImage.url) {
      return productImage.url;
    }
    return undefined;
  };

  // Helper function to get vendor order for current seller
  const getVendorOrder = () => {
    if (!order) return null;
    
    // First check if there's a single vendor_order (from API response)
    if (order.vendor_order) {
      return order.vendor_order;
    }
    
    // Fallback to vendor_orders array if it exists
    if (order.vendor_orders && order.vendor_orders.length > 0) {
      // Get current seller's vendor store ID from localStorage or context
      const currentVendorStoreId = localStorage.getItem('vendor_store_id');
      
      if (currentVendorStoreId) {
        // Filter by current seller's vendor store ID
        return order.vendor_orders.find(vo => 
          vo.vendor_store_id._id === currentVendorStoreId
        ) || order.vendor_orders[0]; // Fallback to first if not found
      }
      
      // Return the first vendor order
      return order.vendor_orders[0];
    }
    
    return null;
  };

  // Helper function to get the relevant status for seller view
  const getSellerOrderStatus = () => {
    const vendorOrder = getVendorOrder();
    // For seller view, show vendor order status instead of main order status
    return vendorOrder?.status || order?.status || 'pending';
  };

  // Helper function to get vendor order ID for current seller
  const getVendorOrderId = () => {
    const vendorOrder = getVendorOrder();
    return vendorOrder?._id || null;
  };

  console.log('Rendering order details - order:', order);
  console.log('Rendering order details - orderItems:', orderItems);
  console.log('Rendering order details - loading:', loading);
  
  if (loading || !order) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Loading order details..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link
            href="/seller/orders"
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Link>
        </div>
        
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                {error || 'Order not found'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loading size="lg" text="Loading order details..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            href="/seller/orders"
            className="flex items-center text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Order #{order?.order_number || 'N/A'}
            </h1>
            <p className="text-gray-600">
              Placed on {order?.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(getSellerOrderStatus())}`}>
            {getStatusIcon(getSellerOrderStatus())}
            <span className="ml-1">{getSellerOrderStatus()}</span>
          </span>
          <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getPaymentStatusColor(order.payment_status || 'pending')}`}>
            {order.payment_status || 'pending'}
          </span>
        </div>
      </div>

      {order?.order_category === 'price_enquiry' && order.enquiry && (
        <EnquiryPanel
          orderId={order.order_id}
          enquiry={order.enquiry}
          checkIn={orderItems[0]?.booking_dates?.check_in_date}
          checkOut={orderItems[0]?.booking_dates?.check_out_date}
          onChanged={fetchOrderDetails}
        />
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Order Items</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {(orderItems || []).map((item) => (
                <div key={item.item_id} className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="w-16 h-16 bg-gray-200 rounded-md flex items-center justify-center">
                        {getProductImageUrl(item.product_image) ? (
                          <img
                            src={getProductImageUrl(item.product_image)}
                            alt={item.product_name || 'Product'}
                            className="w-full h-full object-cover rounded-md"
                          />
                        ) : (
                          <Package className="h-8 w-8 text-gray-400" />
                        )}
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-sm font-medium text-gray-900">
                            {item.product_name || 'Unknown Product'}
                          </h3>
                          <p className="text-sm text-gray-500">
                            SKU: {item.sku || 'N/A'}
                          </p>
                          {item.variant_name && (
                            <p className="text-sm text-gray-500">
                              Variant: {item.variant_name}
                            </p>
                          )}
                          <p className="text-sm text-gray-500">
                            Quantity: {item.quantity || 0}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          {order?.order_category === 'price_enquiry' ? (
                            <>
                              <p className="text-sm font-medium text-gray-900">
                                {order.enquiry?.offline_payment?.agreed_amount
                                  ? `₹${order.enquiry.offline_payment.agreed_amount.toLocaleString('en-IN')} agreed`
                                  : 'Price to be quoted'}
                              </p>
                              {item.variant_price ? (
                                <p className="text-sm text-gray-500">
                                  Listed price ₹{item.variant_price.toLocaleString('en-IN')} / night
                                </p>
                              ) : null}
                            </>
                          ) : (
                            <>
                              <p className="text-sm font-medium text-gray-900">
                                ₹{(item.final_price || 0).toLocaleString()}
                              </p>
                              <p className="text-sm text-gray-500">
                                ₹{(item.unit_price || 0).toLocaleString()} each
                              </p>
                              {item.variant_price ? (
                                <p className="text-xs text-gray-400">
                                  Variant price ₹{item.variant_price.toLocaleString('en-IN')}
                                </p>
                              ) : null}
                            </>
                          )}
                        </div>
                      </div>
                      
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status || 'pending')}`}>
                            {getStatusIcon(item.status || 'pending')}
                            <span className="ml-1">{item.status || 'pending'}</span>
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {canUpdateStatus(item.status || 'pending') && (
                            <button
                              onClick={() => updateOrderItemStatus(item.item_id, getNextStatus(item.status || 'pending')!)}
                              disabled={updatingStatus === item.item_id}
                              className="text-sm text-blue-600 hover:text-blue-900 disabled:opacity-50"
                            >
                              {updatingStatus === item.item_id ? 'Updating...' : getNextStatus(item.status || 'pending')}
                            </button>
                          )}
                          
                          {(item.status || 'pending') === 'shipped' && (
                            <button
                              onClick={() => startEditingTracking(item)}
                              className="text-sm text-green-600 hover:text-green-900"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </div>
                      
                      {/* Tracking Information */}
                      {item.tracking_number && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-md">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                Tracking Number: {item.tracking_number}
                              </p>
                              {item.tracking_url && (
                                <a
                                  href={item.tracking_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:text-blue-900"
                                >
                                  Track Package
                                </a>
                              )}
                              {item.notes && (
                                <p className="text-sm text-gray-600 mt-1">{item.notes}</p>
                              )}
                            </div>
                            <div className="text-right text-sm text-gray-500">
                              {item.shipped_at && (
                                <p>Shipped: {new Date(item.shipped_at).toLocaleDateString()}</p>
                              )}
                              {item.delivered_at && (
                                <p>Delivered: {new Date(item.delivered_at).toLocaleDateString()}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Edit Tracking Form */}
                      {editingTracking === item.item_id && (
                        <div className="mt-3 p-4 border border-gray-200 rounded-md">
                          <div className="space-y-3">
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Tracking Number
                              </label>
                              <input
                                type="text"
                                value={trackingData.tracking_number}
                                onChange={(e) => setTrackingData(prev => ({ ...prev, tracking_number: e.target.value }))}
                                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-green-500 focus:border-green-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Tracking URL
                              </label>
                              <input
                                type="url"
                                value={trackingData.tracking_url}
                                onChange={(e) => setTrackingData(prev => ({ ...prev, tracking_url: e.target.value }))}
                                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-green-500 focus:border-green-500"
                              />
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700">
                                Notes
                              </label>
                              <textarea
                                value={trackingData.notes}
                                onChange={(e) => setTrackingData(prev => ({ ...prev, notes: e.target.value }))}
                                rows={2}
                                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-green-500 focus:border-green-500"
                              />
                            </div>
                            <div className="flex space-x-2">
                              <button
                                onClick={() => updateTrackingInfo(item.item_id)}
                                disabled={updatingStatus === item.item_id}
                                className="flex items-center px-3 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50"
                              >
                                <Save className="h-4 w-4 mr-1" />
                                {updatingStatus === item.item_id ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                onClick={cancelEditingTracking}
                                className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                              >
                                <X className="h-4 w-4 mr-1" />
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Tracking Management */}
          <SellerOrderTrackingManagement
            orderId={orderId}
            orderItems={orderItems || []}
            currentStatus={getSellerOrderStatus()}
            onStatusUpdate={(newStatus) => {
              // Update the order status in the parent component
              setOrder(prev => prev ? { ...prev, status: newStatus } : null);
              toast.success(`Order status updated to ${newStatus}`);
            }}
            onItemUpdate={(itemId, updates) => {
              // Update the order item in the parent component
              setOrderItems(prev => prev.map(item => 
                item.item_id === itemId 
                  ? { ...item, ...updates }
                  : item
              ));
              toast.success('Order item updated successfully');
            }}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Information */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <User className="h-5 w-5 mr-2" />
                Customer Information
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {order.customer?.firstName || ''} {order.customer?.lastName || ''}
                  </p>
                  <p className="text-sm text-gray-500">{order.customer?.email || 'N/A'}</p>
                  <p className="text-sm text-gray-500">{order.customer?.phone || 'N/A'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Shipping Address
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-2">
                <p className="text-sm text-gray-900">{order.shipping_address?.name || 'N/A'}</p>
                <p className="text-sm text-gray-600">{order.shipping_address?.address_line1 || 'N/A'}</p>
                {order.shipping_address?.address_line2 && (
                  <p className="text-sm text-gray-600">{order.shipping_address.address_line2}</p>
                )}
                <p className="text-sm text-gray-600">
                  {order.shipping_address?.city || 'N/A'}, {order.shipping_address?.state || 'N/A'} {order.shipping_address?.postal_code || 'N/A'}
                </p>
                <p className="text-sm text-gray-600">{order.shipping_address?.country || 'N/A'}</p>
                <p className="text-sm text-gray-600">{order.shipping_address?.phone || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Payment Information */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Payment Information
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Method:</span>
                  <span className="text-sm font-medium text-gray-900">{order.payment_method || 'N/A'}</span>
                </div>
                {order.payment_transaction_id && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Transaction ID:</span>
                    <span className="text-sm font-medium text-gray-900">{order.payment_transaction_id}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Status:</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${getPaymentStatusColor(order.payment_status || 'pending')}`}>
                    {order.payment_status || 'pending'}
                  </span>
                </div>
                
                {/* Debug information */}
                <div className="mt-2 p-2 bg-gray-100 rounded text-xs">
                  <div>Debug: Payment Status = {order.payment_status}</div>
                  <div>Debug: Payment Method = {order.payment_method}</div>
                  <div>Debug: Can Process = {canProcessPayment() ? 'Yes' : 'No'}</div>
                </div>
              </div>
              
              {/* Process Payment Button for pending payments */}
              {(canProcessPayment() || order?.payment_status === 'pending') && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => setShowPaymentProcessing(true)}
                    className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Process Payment at Counter
                  </button>
                  <p className="text-xs text-gray-500 mt-2 text-center">
                    Process customer payment when they pay at your location
                  </p>
                </div>
              )}
              
              {/* Always visible test button */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowPaymentProcessing(true)}
                  className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Test Payment Processing (Always Visible)
                </button>
                <p className="text-xs text-gray-500 mt-2 text-center">
                  Test button - always visible for debugging
                </p>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900 flex items-center">
                <Truck className="h-5 w-5 mr-2" />
                Delivery Information
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Estimated Delivery:</span>
                  <span className="text-sm font-medium text-gray-900">
                    {getVendorOrder()?.estimated_delivery_date 
                      ? new Date(getVendorOrder()!.estimated_delivery_date || '').toLocaleDateString()
                      : 'Not set'
                    }
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Actual Delivery:</span>
                  <div className="flex items-center gap-2">
                    {editingDeliveryDate ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          value={deliveryDate}
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          className="text-sm border border-gray-300 rounded px-2 py-1"
                        />
                        <button
                          onClick={updateDeliveryDate}
                          disabled={updatingDeliveryDate}
                          className="text-xs text-green-600 hover:text-green-800 disabled:opacity-50"
                        >
                          {updatingDeliveryDate ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={cancelEditingDeliveryDate}
                          className="text-xs text-gray-600 hover:text-gray-800"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-900">
                          {getVendorOrder()?.actual_delivery_date 
                            ? new Date(getVendorOrder()!.actual_delivery_date || '').toLocaleDateString()
                            : 'Not set'
                          }
                        </span>
                        <button
                          onClick={startEditingDeliveryDate}
                          className="text-xs text-blue-600 hover:text-blue-800"
                          title="Update delivery date"
                        >
                          <Edit className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Order Summary</h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Subtotal:</span>
                  <span className="text-sm font-medium text-gray-900">₹{safeNumber(order.subtotal).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Tax:</span>
                  <span className="text-sm font-medium text-gray-900">₹{safeNumber(order.tax_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Shipping:</span>
                  <span className="text-sm font-medium text-gray-900">₹{safeNumber(order.shipping_amount).toLocaleString()}</span>
                </div>
                {safeNumber(order.discount_amount) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600">Discount:</span>
                    <span className="text-sm font-medium text-red-600">-₹{safeNumber(order.discount_amount).toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 pt-3">
                  <div className="flex justify-between">
                    <span className="text-base font-medium text-gray-900">Total:</span>
                    <span className="text-base font-bold text-gray-900">₹{safeNumber(order.total_amount).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Actions */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Order Actions</h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {/* Status Information */}
                <div className="p-3 bg-gray-50 rounded-md">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Status Information</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Your Status:</span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(getSellerOrderStatus())}`}>
                        {getStatusIcon(getSellerOrderStatus())}
                        <span className="ml-1">{getSellerOrderStatus()}</span>
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Overall Order:</span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status || 'pending')}`}>
                        {getStatusIcon(order.status || 'pending')}
                        <span className="ml-1">{order.status || 'pending'}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {canUpdateStatus(getSellerOrderStatus()) && (
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const currentStatus = getSellerOrderStatus();
                        const nextStatus = getNextStatus(currentStatus);
                        console.log('Button clicked!');
                        console.log('Current status:', currentStatus);
                        console.log('Next status:', nextStatus);
                        console.log('Can update status:', canUpdateStatus(currentStatus));
                        updateOrderStatus(nextStatus!);
                      }}
                      disabled={updatingStatus === 'order'}
                      className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 disabled:opacity-50"
                    >
                      {updatingStatus === 'order' ? 'Updating...' : `Mark as ${getNextStatus(getSellerOrderStatus())}`}
                    </button>
                    
                    {/* Debug button for testing */}
                    <button
                      onClick={() => {
                        console.log('Debug button clicked!');
                        console.log('Current order:', order);
                        console.log('Current vendor order:', getVendorOrder());
                        console.log('Current seller status:', getSellerOrderStatus());
                        console.log('Next status:', getNextStatus(getSellerOrderStatus()));
                        alert(`Current: ${getSellerOrderStatus()}, Next: ${getNextStatus(getSellerOrderStatus())}`);
                      }}
                      className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200"
                    >
                      Debug Status
                    </button>
                    
                    {/* Test API endpoint button */}
                    <button
                      onClick={async () => {
                        try {
                          console.log('Testing API endpoint...');
                          const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.SELLER_ORDER_STATUS(order.order_id)}`;
                          console.log('Testing endpoint:', endpoint);
                          
                          const response = await fetch(`${API_CONFIG.BASE_URL}${endpoint}`, {
                            method: 'PUT',
                            headers: {
                              'Authorization': `Bearer ${localStorage.getItem('admin_token')}`,
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({ status: 'processing' }),
                          });
                          
                          console.log('Test response status:', response.status);
                          const data = await response.json();
                          console.log('Test response data:', data);
                          alert(`API Test: Status ${response.status}, Data: ${JSON.stringify(data, null, 2)}`);
                        } catch (error) {
                          console.error('API test error:', error);
                          alert(`API Test Error: ${error}`);
                        }
                      }}
                      className="w-full flex items-center justify-center px-4 py-2 border border-blue-300 text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
                    >
                      Test API Endpoint
                    </button>
                  </div>
                )}
                
                {order.notes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-md">
                    <h3 className="text-sm font-medium text-gray-900 mb-1">Order Notes</h3>
                    <p className="text-sm text-gray-600">{order.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Vendor Payment Processing Modal */}
      {showPaymentProcessing && order && (
        <VendorPaymentProcessing
          orderId={order.order_id}
          orderNumber={order.order_number}
          totalAmount={safeNumber(order.total_amount)}
          customerName={`${order.customer?.firstName || ''} ${order.customer?.lastName || ''}`.trim() || 'Customer'}
          customerPhone={order.customer?.phone || order.shipping_address?.phone || ''}
          onPaymentSuccess={handlePaymentSuccess}
          onClose={() => setShowPaymentProcessing(false)}
        />
      )}
    </div>
  );
} 