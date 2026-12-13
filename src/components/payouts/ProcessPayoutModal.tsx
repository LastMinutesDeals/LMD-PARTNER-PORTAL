'use client';

import { useState } from 'react';
import { X, DollarSign, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { PayoutRequest, ProcessPayoutData, centsToINR, formatINR } from '../../types/payout';

interface ProcessPayoutModalProps {
  payout: PayoutRequest;
  onClose: () => void;
  onProcess: (payoutData: ProcessPayoutData) => void;
}

export default function ProcessPayoutModal({ payout, onClose, onProcess }: ProcessPayoutModalProps) {
  const [status, setStatus] = useState<'completed' | 'failed'>('completed');
  const [paymentTransactionId, setPaymentTransactionId] = useState('');
  const [paymentReference, setPaymentReference] = useState('');
  const [failureReason, setFailureReason] = useState('');
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (status === 'failed' && !failureReason.trim()) {
      alert('Please provide a failure reason');
      return;
    }

    if (status === 'completed' && !paymentTransactionId.trim()) {
      alert('Please provide a payment transaction ID');
      return;
    }

    setIsProcessing(true);

    try {
      const payoutData: ProcessPayoutData = {
        payout_request_id: payout._id,
        status,
        payment_transaction_id: paymentTransactionId || undefined,
        payment_reference: paymentReference || undefined,
        failure_reason: failureReason || undefined,
        notes: notes || undefined,
      };

      await onProcess(payoutData);
    } catch (error) {
      console.error('Error processing payout:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-medium text-gray-900">
            Process Payout
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Payout Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-md font-medium text-gray-900 mb-3">Payout Summary</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Request ID</label>
                <p className="mt-1 text-sm text-gray-900">{payout.request_id}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Vendor</label>
                <p className="mt-1 text-sm text-gray-900">{payout.vendor_name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Net Amount</label>
                <p className="mt-1 text-lg font-semibold text-green-600">
                  {formatINR(centsToINR(payout.amount_details.net_amount))}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Method</label>
                <p className="mt-1 text-sm text-gray-900 capitalize">
                  {payout.payout_method.replace('_', ' ')}
                </p>
              </div>
            </div>
          </div>

          {/* Process Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Status Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Processing Status
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="completed"
                    checked={status === 'completed'}
                    onChange={(e) => setStatus(e.target.value as 'completed')}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700 flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-1" />
                    Completed
                  </span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="failed"
                    checked={status === 'failed'}
                    onChange={(e) => setStatus(e.target.value as 'failed')}
                    className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300"
                  />
                  <span className="ml-2 text-sm text-gray-700 flex items-center">
                    <XCircle className="h-4 w-4 text-red-500 mr-1" />
                    Failed
                  </span>
                </label>
              </div>
            </div>

            {/* Payment Transaction ID */}
            {status === 'completed' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Payment Transaction ID *
                </label>
                <input
                  type="text"
                  value={paymentTransactionId}
                  onChange={(e) => setPaymentTransactionId(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter payment transaction ID"
                  required
                />
              </div>
            )}

            {/* Payment Reference */}
            {status === 'completed' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Payment Reference
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter payment reference (optional)"
                />
              </div>
            )}

            {/* Failure Reason */}
            {status === 'failed' && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Failure Reason *
                </label>
                <textarea
                  value={failureReason}
                  onChange={(e) => setFailureReason(e.target.value)}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Please provide a reason for the failure"
                  required
                />
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Additional notes (optional)"
              />
            </div>

            {/* Warning for Failed Status */}
            {status === 'failed' && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-red-400" />
                  <div className="ml-3">
                    <h3 className="text-sm font-medium text-red-800">Warning</h3>
                    <p className="text-sm text-red-700 mt-1">
                      Marking this payout as failed will notify the vendor and may require manual intervention.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                disabled={isProcessing}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={`px-4 py-2 text-sm font-medium text-white rounded-md ${
                  status === 'completed' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-red-600 hover:bg-red-700'
                } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processing...
                  </div>
                ) : (
                  `${status === 'completed' ? 'Complete' : 'Mark as Failed'} Payout`
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
} 