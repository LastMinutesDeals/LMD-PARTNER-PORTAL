'use client';

import React, { useState } from 'react';
import {
  CreditCard,
  Smartphone,
  Banknote,
  CheckCircle,
  AlertCircle,
  X,
  Receipt,
  Download,
  Printer,
  QrCode,
  Wallet,
  Building2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { API_CONFIG } from '@/config/api';

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  enabled: boolean;
}

interface PaymentData {
  method: string;
  amount: number;
  reference?: string;
  notes?: string;
  customerName?: string;
  customerPhone?: string;
}

interface VendorPaymentProcessingProps {
  orderId: string;
  orderNumber: string;
  totalAmount: number;
  customerName: string;
  customerPhone: string;
  onPaymentSuccess: (paymentData: any) => void;
  onClose: () => void;
}

const paymentMethods: PaymentMethod[] = [
  {
    id: 'cash',
    name: 'Cash',
    icon: <Banknote className="h-6 w-6" />,
    description: 'Cash payment at counter',
    enabled: true
  },
  {
    id: 'credit_card',
    name: 'Credit Card',
    icon: <CreditCard className="h-6 w-6" />,
    description: 'Credit card payment',
    enabled: true
  },
  {
    id: 'debit_card',
    name: 'Debit Card',
    icon: <CreditCard className="h-6 w-6" />,
    description: 'Debit card payment',
    enabled: true
  },
  {
    id: 'upi',
    name: 'UPI',
    icon: <Smartphone className="h-6 w-6" />,
    description: 'UPI payment via QR code',
    enabled: true
  },
  {
    id: 'wallet',
    name: 'Digital Wallet',
    icon: <Wallet className="h-6 w-6" />,
    description: 'Paytm, PhonePe, Google Pay',
    enabled: true
  },
  {
    id: 'net_banking',
    name: 'Net Banking',
    icon: <Building2 className="h-6 w-6" />,
    description: 'Online banking transfer',
    enabled: true
  }
];

export default function VendorPaymentProcessing({
  orderId,
  orderNumber,
  totalAmount,
  customerName,
  customerPhone,
  onPaymentSuccess,
  onClose
}: VendorPaymentProcessingProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [paymentData, setPaymentData] = useState<PaymentData>({
    method: '',
    amount: totalAmount,
    reference: '',
    notes: '',
    customerName,
    customerPhone
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentResult, setPaymentResult] = useState<any>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    setPaymentData(prev => ({ ...prev, method: methodId }));
  };

  const handleInputChange = (field: keyof PaymentData, value: string | number) => {
    setPaymentData(prev => ({ ...prev, [field]: value }));
  };

  const generateReference = () => {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    return `PAY-${timestamp}-${random}`;
  };

  const processPayment = async () => {
    if (!selectedMethod) {
      toast.error('Please select a payment method');
      return;
    }

    if (paymentData.amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    setIsProcessing(true);

    try {
      // Generate reference if not provided
      const reference = paymentData.reference || generateReference();

      const paymentPayload = {
        order_id: orderId,
        order_number: orderNumber,
        payment_method: selectedMethod,
        amount: paymentData.amount,
        reference_id: reference,
        customer_name: paymentData.customerName,
        customer_phone: paymentData.customerPhone,
        notes: paymentData.notes || `Payment for order ${orderNumber}`,
        processed_by: 'vendor', // Indicate this was processed by vendor
        payment_status: 'paid'
      };

      // Call the payment processing API
      const response = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/retail/orders/vendor-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        },
        body: JSON.stringify(paymentPayload)
      });

      const result = await response.json();

      if (result.success) {
        setPaymentResult({
          ...result.data,
          reference,
          method: selectedMethod,
          amount: paymentData.amount,
          timestamp: new Date().toISOString()
        });
        setShowReceipt(true);
        toast.success('Payment processed successfully!');
        onPaymentSuccess(result.data);
      } else {
        throw new Error(result.message || 'Payment processing failed');
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      toast.error(error instanceof Error ? error.message : 'Payment processing failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const printReceipt = () => {
    window.print();
  };

  const downloadReceipt = () => {
    const receiptData = {
      orderNumber,
      paymentReference: paymentResult?.reference,
      amount: paymentResult?.amount,
      method: paymentResult?.method,
      timestamp: paymentResult?.timestamp,
      customerName,
      customerPhone
    };
    
    const dataStr = JSON.stringify(receiptData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payment-receipt-${orderNumber}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (showReceipt && paymentResult) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          {/* Receipt Header */}
          <div className="bg-green-600 text-white p-6 rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CheckCircle className="h-8 w-8 mr-3" />
                <div>
                  <h2 className="text-xl font-bold">Payment Successful</h2>
                  <p className="text-green-100">Transaction completed</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-green-200 transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Receipt Content */}
          <div className="p-6 space-y-4">
            <div className="text-center border-b pb-4">
              <h3 className="text-lg font-semibold text-gray-900">Payment Receipt</h3>
              <p className="text-sm text-gray-600">Order #{orderNumber}</p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Reference ID:</span>
                <span className="font-mono text-sm">{paymentResult.reference}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold">{formatCurrency(paymentResult.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Method:</span>
                <span className="capitalize">{paymentResult.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Customer:</span>
                <span>{customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <span>{customerPhone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span>{new Date(paymentResult.timestamp).toLocaleString()}</span>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>Total Paid:</span>
                <span className="text-green-600">{formatCurrency(paymentResult.amount)}</span>
              </div>
            </div>
          </div>

          {/* Receipt Actions */}
          <div className="p-6 border-t bg-gray-50 rounded-b-lg">
            <div className="flex space-x-3">
              <button
                onClick={printReceipt}
                className="flex-1 flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print
              </button>
              <button
                onClick={downloadReceipt}
                className="flex-1 flex items-center justify-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </button>
            </div>
            <button
              onClick={onClose}
              className="w-full mt-3 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Receipt className="h-8 w-8 mr-3" />
              <div>
                <h2 className="text-xl font-bold">Process Payment</h2>
                <p className="text-blue-100">Order #{orderNumber}</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-200 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Order Summary */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Order Summary</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Customer:</span>
                <span className="ml-2 font-medium">{customerName}</span>
              </div>
              <div>
                <span className="text-gray-600">Phone:</span>
                <span className="ml-2 font-medium">{customerPhone}</span>
              </div>
              <div className="col-span-2">
                <span className="text-gray-600">Total Amount:</span>
                <span className="ml-2 font-bold text-lg text-green-600">{formatCurrency(totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4">Select Payment Method</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => handleMethodSelect(method.id)}
                  disabled={!method.enabled}
                  className={`p-4 border-2 rounded-lg text-left transition-all ${
                    selectedMethod === method.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${!method.enabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center">
                    <div className={`mr-3 ${selectedMethod === method.id ? 'text-blue-600' : 'text-gray-600'}`}>
                      {method.icon}
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{method.name}</div>
                      <div className="text-sm text-gray-600">{method.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Details */}
          {selectedMethod && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">Payment Details</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount
                  </label>
                  <input
                    type="number"
                    value={paymentData.amount}
                    onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter amount"
                    min="0"
                    step="0.01"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Reference ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={paymentData.reference}
                    onChange={(e) => handleInputChange('reference', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter reference ID or leave blank for auto-generation"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={paymentData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Add any additional notes..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={processPayment}
              disabled={!selectedMethod || isProcessing}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Processing...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Process Payment
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
