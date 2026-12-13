'use client';

import { useState } from 'react';
import { X, Package, Store, AlertCircle } from 'lucide-react';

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

interface Order {
  _id: string;
  order_number: string;
  status: string;
  vendor_orders: VendorOrder[];
}

interface OrderStatusModalProps {
  order: Order;
  onClose: () => void;
  onUpdate: (orderId: string, status: string) => Promise<void>;
}

const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-blue-100 text-blue-800' },
  { value: 'processing', label: 'Processing', color: 'bg-purple-100 text-purple-800' },
  { value: 'shipped', label: 'Shipped', color: 'bg-indigo-100 text-indigo-800' },
  { value: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-800' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' },
];

export default function OrderStatusModal({ order, onClose, onUpdate }: OrderStatusModalProps) {
  const [selectedStatus, setSelectedStatus] = useState(order.status);
  const [vendorStatuses, setVendorStatuses] = useState<Record<string, string>>(
    order.vendor_orders.reduce((acc, vo) => {
      acc[vo.vendor_store_id._id] = vo.status;
      return acc;
    }, {} as Record<string, string>)
  );
  const [updateType, setUpdateType] = useState<'overall' | 'vendor'>('overall');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpdate = async () => {
    try {
      setLoading(true);
      setError('');

      if (updateType === 'overall') {
        await onUpdate(order._id, selectedStatus);
      } else {
        // Update vendor-specific statuses
        for (const [vendorId, status] of Object.entries(vendorStatuses)) {
          if (status !== order.vendor_orders.find(vo => vo.vendor_store_id._id === vendorId)?.status) {
            // Here you would call the vendor-specific update API
            console.log(`Updating vendor ${vendorId} status to ${status}`);
          }
        }
      }

      onClose();
    } catch (error) {
      setError('Failed to update order status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const statusObj = ORDER_STATUSES.find(s => s.value === status);
    return statusObj?.color || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const statusObj = ORDER_STATUSES.find(s => s.value === status);
    return statusObj?.label || status;
  };

  return (
    <div className="fixed inset-0 z-[9999] overflow-y-auto text-black">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={onClose}></div>

        <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full z-[10000]">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Update Order Status
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="mb-4">
              <div className="text-sm text-gray-600 mb-2">
                Order: <span className="font-medium">{order.order_number}</span>
              </div>
              <div className="text-sm text-gray-600">
                Current Status: 
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ml-2 ${getStatusColor(order.status)}`}>
                  {getStatusLabel(order.status)}
                </span>
              </div>
            </div>

            {/* Update Type Selection */}
            <div className="mb-6">
              <label className="text-sm font-medium text-gray-700 mb-3 block">Update Type</label>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="overall"
                    checked={updateType === 'overall'}
                    onChange={(e) => setUpdateType(e.target.value as 'overall' | 'vendor')}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Overall Order Status</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="vendor"
                    checked={updateType === 'vendor'}
                    onChange={(e) => setUpdateType(e.target.value as 'overall' | 'vendor')}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700">Individual Vendor Status</span>
                </label>
              </div>
            </div>

            {/* Overall Status Update */}
            {updateType === 'overall' && (
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">New Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Vendor Status Updates */}
            {updateType === 'vendor' && (
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">Vendor Status Updates</label>
                <div className="space-y-4">
                  {order.vendor_orders.map((vendorOrder) => (
                    <div key={vendorOrder.vendor_store_id._id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center">
                          <Store className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm font-medium text-gray-900">
                            {vendorOrder.vendor_store_id.store_name}
                          </span>
                        </div>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(vendorOrder.status)}`}>
                          Current: {getStatusLabel(vendorOrder.status)}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 mb-2">
                        Order: {vendorOrder.vendor_order_number}
                      </div>
                      <select
                        value={vendorStatuses[vendorOrder.vendor_store_id._id] || vendorOrder.status}
                        onChange={(e) => setVendorStatuses(prev => ({
                          ...prev,
                          [vendorOrder.vendor_store_id._id]: e.target.value
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 text-sm"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Warning for Cancellation */}
            {selectedStatus === 'cancelled' && updateType === 'overall' && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                  <div className="text-sm text-red-700">
                    <strong>Warning:</strong> Cancelling this order will restore inventory and may affect customer experience.
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <div className="text-sm text-red-700">{error}</div>
              </div>
            )}
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={handleUpdate}
              disabled={loading}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed sm:ml-3 sm:w-auto sm:text-sm"
            >
              {loading ? 'Updating...' : 'Update Status'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 