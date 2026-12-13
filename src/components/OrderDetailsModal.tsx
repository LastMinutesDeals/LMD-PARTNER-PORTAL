'use client';

import { X, User, Package, MapPin, CreditCard, Calendar, Phone, Mail, Store } from 'lucide-react';

interface OrderItem {
  _id: string;
  variant_id: {
    _id: string;
    sku: string;
    variant_name: string;
  };
  product_id: {
    _id: string;
    name: string;
    brand: string;
    images: Array<{
      url: string;
      is_primary: boolean;
    }>;
  };
  vendor_store_id: {
    _id: string;
    store_name: string;
  };
  quantity: number;
  unit_price: {
    $numberDecimal: string;
  };
  total_price: {
    $numberDecimal: string;
  };
  final_price: {
    $numberDecimal: string;
  };
  status: string;
  vendor_order_id?: string;
}

interface VendorOrder {
  vendor_store_id: {
    _id: string;
    store_name: string;
  };
  vendor_order_number: string;
  status: string;
  subtotal: {
    $numberDecimal: string;
  };
  total_amount: {
    $numberDecimal: string;
  };
  shipping_amount?: {
    $numberDecimal: string;
  };
}

interface Payment {
  _id: string;
  status: string;
  amount: number;
  currency: string;
  payment_method: string;
  refund_status: string;
  refunded_amount: number;
  created_at: string;
  payment_captured_at: string;
}

interface Order {
  _id: string;
  order_number: string;
  customer_id: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  status: string;
  payment_status: string;
  payment_method?: string;
  payment_transaction_id?: string;
  subtotal: {
    $numberDecimal: string;
  };
  discount_amount: {
    $numberDecimal: string;
  };
  tax_amount: {
    $numberDecimal: string;
  };
  shipping_amount: {
    $numberDecimal: string;
  };
  total_amount: {
    $numberDecimal: string;
  };
  currency: string;
  vendor_orders: VendorOrder[];
  billing_address: {
    name: string;
    email: string;
    address_line1: string;
    address_line2: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    phone: string;
  };
  shipping_address: {
    name: string;
    email: string;
    address_line1: string;
    address_line2: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    phone: string;
  };
  notes: string;
  coupon_code: string | null;
  coupon_discount: {
    $numberDecimal: string;
  };
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  payments?: Payment[];
}

interface OrderDetailsModalProps {
  order: Order;
  onClose: () => void;
  showPaymentInfo?: boolean;
}

export default function OrderDetailsModal({ order, onClose, showPaymentInfo = false }: OrderDetailsModalProps) {
  console.log('OrderDetailsModal rendered with order:', order.order_number);
  const formatCurrency = (amount: { $numberDecimal: string } | number | null | undefined, currency: string) => {
    if (amount === null || amount === undefined) {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currency || 'INR',
      }).format(0);
    }
    const numericAmount = typeof amount === 'number' ? amount : parseFloat(amount.$numberDecimal);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
    }).format(numericAmount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose}></div>

        <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full z-[10000]">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Order Details - {order.order_number}
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Order Summary */}
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Order Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order Number:</span>
                      <span className="font-medium">{order.order_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Status:</span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(order.payment_status)}`}>
                        {order.payment_status}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="font-medium">{formatDate(order.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Updated:</span>
                      <span className="font-medium">{formatDate(order.updated_at)}</span>
                    </div>
                  </div>
                </div>

                {/* Customer Information */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                    <User className="h-4 w-4 mr-2" />
                    Customer Information
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <span className="text-gray-600 w-20">Name:</span>
                      <span className="font-medium">{order.customer_id.firstName} {order.customer_id.lastName}</span>
                    </div>
                    <div className="flex items-center">
                      <Mail className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-600">{order.customer_id.email}</span>
                    </div>
                    <div className="flex items-center">
                      <Phone className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-gray-600">{order.customer_id.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Financial Summary
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-medium">{formatCurrency(order.subtotal, order.currency)}</span>
                    </div>
                    {order.discount_amount && parseFloat(order.discount_amount.$numberDecimal) > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Discount:</span>
                        <span className="font-medium text-green-600">-{formatCurrency(order.discount_amount, order.currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tax:</span>
                      <span className="font-medium">{formatCurrency(order.tax_amount, order.currency)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Shipping:</span>
                      <span className="font-medium">{formatCurrency(order.shipping_amount, order.currency)}</span>
                    </div>
                    <div className="flex justify-between border-t pt-2">
                      <span className="text-gray-900 font-medium">Total:</span>
                      <span className="text-gray-900 font-bold">{formatCurrency(order.total_amount, order.currency)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Addresses and Vendor Orders */}
              <div className="space-y-4">
                {/* Shipping Address */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                    <MapPin className="h-4 w-4 mr-2" />
                    Shipping Address
                  </h4>
                  <div className="text-sm text-gray-600">
                    <div className="font-medium">{order.shipping_address.name}</div>
                    <div>{order.shipping_address.address_line1}</div>
                    {order.shipping_address.address_line2 && (
                      <div>{order.shipping_address.address_line2}</div>
                    )}
                    <div>
                      {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
                    </div>
                    <div>{order.shipping_address.country}</div>
                    <div className="mt-1">{order.shipping_address.phone}</div>
                  </div>
                </div>

                {/* Vendor Orders */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                    <Store className="h-4 w-4 mr-2" />
                    Vendor Orders ({order.vendor_orders.length})
                  </h4>
                  <div className="space-y-3">
                    {(order.vendor_orders || []).map((vendorOrder, index) => (
                      <div key={index} className="border-l-4 border-blue-500 pl-3">
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">{vendorOrder.vendor_store_id.store_name}</div>
                          <div className="text-gray-600">Order: {vendorOrder.vendor_order_number}</div>
                          <div className="flex items-center justify-between mt-1">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(vendorOrder.status)}`}>
                              {vendorOrder.status}
                            </span>
                            <span className="font-medium">{formatCurrency(vendorOrder.total_amount, order.currency)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payment Information */}
                {showPaymentInfo && order.payments && order.payments.length > 0 && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Payment Information
                    </h4>
                    <div className="space-y-2 text-sm">
                      {(order.payments || []).map((payment, index) => (
                        <div key={index} className="border-l-4 border-green-500 pl-3">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Payment ID:</span>
                            <span className="font-medium">{payment._id}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Status:</span>
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(payment.status)}`}>
                              {payment.status}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Amount:</span>
                            <span className="font-medium">{formatCurrency(payment.amount, payment.currency)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Method:</span>
                            <span className="font-medium">{payment.payment_method}</span>
                          </div>
                          {payment.payment_captured_at && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Captured:</span>
                              <span className="font-medium">{formatDate(payment.payment_captured_at)}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {order.notes && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">Order Notes</h4>
                    <p className="text-sm text-gray-600">{order.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Order Items */}
            {order.items && order.items.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <Package className="h-4 w-4 mr-2" />
                  Order Items ({order.items.length})
                </h4>
                <div className="bg-gray-50 rounded-lg overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Variant</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {(order.items || []).map((item) => (
                        <tr key={item._id}>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm font-medium text-gray-900">{item.product_id.name}</div>
                            <div className="text-sm text-gray-500">{item.product_id.brand}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{item.variant_id.variant_name}</div>
                            <div className="text-sm text-gray-500">SKU: {item.variant_id.sku}</div>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            {item.quantity}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            {formatCurrency(item.unit_price, order.currency)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            {formatCurrency(item.total_price, order.currency)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 