'use client';

import { X, CreditCard, DollarSign, Calendar, AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface Payment {
  _id: string;
  status: string;
  amount: number;
  currency: string;
  payment_method: string;
  payment_method_details?: {
    card_type?: string;
    last4?: string;
    bank_name?: string;
    upi_id?: string;
  };
  refund_status?: string;
  refunded_amount?: number;
  created_at: string;
  payment_captured_at?: string;
  failure_reason?: string;
  transaction_id?: string;
}

interface PaymentInfoModalProps {
  payment: Payment;
  onClose: () => void;
}

export default function PaymentInfoModal({ payment, onClose }: PaymentInfoModalProps) {
  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
    }).format(amount);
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

  const getPaymentStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800',
      processing: 'bg-blue-100 text-blue-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
      case 'processing':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <CreditCard className="h-5 w-5 text-gray-500" />;
    }
  };

  const getPaymentMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case 'razorpay':
        return <CreditCard className="h-4 w-4" />;
      case 'upi':
        return <DollarSign className="h-4 w-4" />;
      case 'netbanking':
        return <DollarSign className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Payment Information
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Payment Status */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-gray-700">Payment Status</span>
                <div className="flex items-center">
                  {getPaymentStatusIcon(payment.status)}
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ml-2 ${getPaymentStatusColor(payment.status)}`}>
                    {payment.status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Details */}
            <div className="space-y-4">
              {/* Basic Payment Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Payment Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Payment ID:</span>
                    <span className="font-medium">{payment._id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Amount:</span>
                    <span className="font-medium">{formatCurrency(payment.amount, payment.currency)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Method:</span>
                    <span className="font-medium flex items-center">
                      {getPaymentMethodIcon(payment.payment_method)}
                      <span className="ml-1">{payment.payment_method}</span>
                    </span>
                  </div>
                  {payment.transaction_id && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Transaction ID:</span>
                      <span className="font-medium">{payment.transaction_id}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Method Details */}
              {payment.payment_method_details && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Payment Method Details</h4>
                  <div className="space-y-2 text-sm">
                    {payment.payment_method_details.card_type && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Card Type:</span>
                        <span className="font-medium">{payment.payment_method_details.card_type}</span>
                      </div>
                    )}
                    {payment.payment_method_details.last4 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last 4 Digits:</span>
                        <span className="font-medium">**** {payment.payment_method_details.last4}</span>
                      </div>
                    )}
                    {payment.payment_method_details.bank_name && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Bank:</span>
                        <span className="font-medium">{payment.payment_method_details.bank_name}</span>
                      </div>
                    )}
                    {payment.payment_method_details.upi_id && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">UPI ID:</span>
                        <span className="font-medium">{payment.payment_method_details.upi_id}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Refund Information */}
              {payment.refund_status && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Refund Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Refund Status:</span>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPaymentStatusColor(payment.refund_status)}`}>
                        {payment.refund_status.toUpperCase()}
                      </span>
                    </div>
                    {payment.refunded_amount && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Refunded Amount:</span>
                        <span className="font-medium text-green-600">
                          {formatCurrency(payment.refunded_amount, payment.currency)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Failure Information */}
              {payment.failure_reason && (
                <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <h4 className="text-sm font-medium text-red-900 mb-3 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Failure Reason
                  </h4>
                  <p className="text-sm text-red-700">{payment.failure_reason}</p>
                </div>
              )}

              {/* Timestamps */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  Timestamps
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Created:</span>
                    <span className="font-medium">{formatDate(payment.created_at)}</span>
                  </div>
                  {payment.payment_captured_at && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Captured:</span>
                      <span className="font-medium">{formatDate(payment.payment_captured_at)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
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