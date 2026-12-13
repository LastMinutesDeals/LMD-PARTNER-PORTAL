'use client';

import { X, DollarSign, Calendar, Package, User, CreditCard } from 'lucide-react';
import { PayoutRequest, centsToINR, formatINR } from '../../types/payout';

interface PayoutDetailsModalProps {
  payout: PayoutRequest;
  onClose: () => void;
  onProcessPayout: () => void;
}

export default function PayoutDetailsModal({ payout, onClose, onProcessPayout }: PayoutDetailsModalProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center px-3 py-1 rounded-full text-sm font-medium";
    
    switch (status) {
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case 'approved':
        return `${baseClasses} bg-green-100 text-green-800`;
      case 'rejected':
        return `${baseClasses} bg-red-100 text-red-800`;
      case 'cancelled':
        return `${baseClasses} bg-gray-100 text-gray-800`;
      case 'completed':
        return `${baseClasses} bg-blue-100 text-blue-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const getPayoutMethodIcon = (method: string) => {
    switch (method) {
      case 'bank_transfer':
        return <CreditCard className="h-5 w-5 text-blue-600" />;
      case 'upi':
        return <CreditCard className="h-5 w-5 text-purple-600" />;
      case 'cheque':
        return <CreditCard className="h-5 w-5 text-orange-600" />;
      case 'cash':
        return <DollarSign className="h-5 w-5 text-green-600" />;
      default:
        return <CreditCard className="h-5 w-5 text-gray-600" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-medium text-gray-900">
            Payout Request Details
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Header Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg font-semibold text-gray-900">
                  {payout.request_id}
                </h4>
                <p className="text-sm text-gray-500">
                  Requested on {formatDate(payout.requested_at)}
                </p>
              </div>
              <div className="text-right">
                <span className={getStatusBadge(payout.status)}>
                  {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                </span>
              </div>
            </div>
          </div>

          {/* Vendor Information */}
          <div className="bg-white border rounded-lg p-4">
            <h5 className="text-md font-medium text-gray-900 mb-3 flex items-center">
              <User className="h-4 w-4 mr-2" />
              Vendor Information
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Vendor Name</label>
                <p className="mt-1 text-sm text-gray-900">{payout.vendor_name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Vendor ID</label>
                <p className="mt-1 text-sm text-gray-900">{payout.vendor_id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Store ID</label>
                <p className="mt-1 text-sm text-gray-900">
                  {typeof payout.vendor_store_id === 'string' 
                    ? payout.vendor_store_id 
                    : payout.vendor_store_id._id}
                </p>
              </div>
            </div>
          </div>

          {/* Amount Details */}
          <div className="bg-white border rounded-lg p-4">
            <h5 className="text-md font-medium text-gray-900 mb-3 flex items-center">
              <DollarSign className="h-4 w-4 mr-2" />
              Payout Breakdown
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Total Revenue (Gross)</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {formatINR(centsToINR(payout.amount_details.gross_amount))}
                </p>
                <p className="text-xs text-gray-500">Full order revenue received by vendor</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Net Payout Amount</label>
                <p className="mt-1 text-lg font-semibold text-green-600">
                  {formatINR(centsToINR(payout.amount_details.net_amount))}
                </p>
                <p className="text-xs text-gray-500">Amount after deductions</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Commission Deduction</label>
                <p className="mt-1 text-sm text-red-600">
                  -{formatINR(centsToINR(payout.amount_details.commission_amount))}
                </p>
                <p className="text-xs text-gray-500">Platform commission</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Tax Deduction</label>
                <p className="mt-1 text-sm text-red-600">
                  -{formatINR(centsToINR(payout.amount_details.tax_amount))}
                </p>
                <p className="text-xs text-gray-500">GST (18%)</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Processing Fee</label>
                <p className="mt-1 text-sm text-red-600">
                  -{formatINR(centsToINR(payout.amount_details.processing_fee))}
                </p>
                <p className="text-xs text-gray-500">Transaction processing fee</p>
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div className="bg-white border rounded-lg p-4">
            <h5 className="text-md font-medium text-gray-900 mb-3 flex items-center">
              <Package className="h-4 w-4 mr-2" />
              Order Details
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Total Orders</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {payout.order_details.total_orders}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Period Start</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(payout.order_details.period_start).toLocaleDateString()}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Period End</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(payout.order_details.period_end).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Payout Method */}
          <div className="bg-white border rounded-lg p-4">
            <h5 className="text-md font-medium text-gray-900 mb-3 flex items-center">
              {getPayoutMethodIcon(payout.payout_method)}
              <span className="ml-2">Payout Method</span>
            </h5>
            <div>
              <label className="block text-sm font-medium text-gray-700">Method</label>
              <p className="mt-1 text-sm text-gray-900 capitalize">
                {payout.payout_method.replace('_', ' ')}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Close
            </button>
            {(payout.status === 'pending' || payout.status === 'approved') && (
              <button
                onClick={onProcessPayout}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                Process Payout
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 