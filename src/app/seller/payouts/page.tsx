'use client';

import { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Download,
  Plus,
  Filter,
  Search,
  Users,
  FileText,
  RefreshCw,
  Eye,
  Calendar,
  Package
} from 'lucide-react';
import Layout from '@/components/Layout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { API_CONFIG, apiRequest, getDefaultHeaders } from '@/config/api';
import { centsToINR, formatINR } from '@/types/payout';

interface SellerPayoutStats {
  current_month: {
    total_orders: number;
    gross_amount: number;
    net_amount: number;
    commission_amount: number;
  };
  last_month: {
    total_orders: number;
    gross_amount: number;
    net_amount: number;
    commission_amount: number;
  };
  pending_requests: number;
  completed_payouts: number;
  available_balance: number;
  pending_balance: number;
}

interface PayoutRequest {
  _id: string;
  request_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed' | 'failed';
  amount_details: {
    gross_amount: number;
    commission_amount: number;
    tax_amount: number;
    processing_fee: number;
    net_amount: number;
  };
  payout_method: 'bank_transfer' | 'upi' | 'cheque' | 'cash';
  payout_details: {
    account_number?: string;
    ifsc_code?: string;
    upi_id?: string;
    bank_name?: string;
    account_holder_name?: string;
    cheque_number?: string;
  };
  order_details: {
    total_orders: number;
    order_ids: string[];
    order_numbers: string[];
    period_start: string;
    period_end: string;
  };
  requested_at: string;
  reviewed_at?: string;
  processed_at?: string;
  notes?: string;
  rejection_reason?: string;
  failure_reason?: string;
}

interface Payout {
  _id: string;
  payout_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  amount_details: {
    gross_amount: number;
    commission_amount: number;
    tax_amount: number;
    processing_fee: number;
    net_amount: number;
  };
  payout_method: 'bank_transfer' | 'upi' | 'cheque' | 'cash';
  payout_details: {
    account_number?: string;
    ifsc_code?: string;
    upi_id?: string;
    bank_name?: string;
    account_holder_name?: string;
    cheque_number?: string;
  };
  order_details: {
    total_orders: number;
    order_ids: string[];
    order_numbers: string[];
    period_start: string;
    period_end: string;
  };
  payment_transaction_id?: string;
  payment_reference?: string;
  processed_at?: string;
  failure_reason?: string;
  notes?: string;
  created_at: string;
}

interface UnpaidOrder {
  order_id: string;
  order_number: string;
  customer: {
    _id: string;
    firstName?: string;
    lastName?: string;
    fullName?: string;
    email: string;
  };
  vendor_order: {
    vendor_store_id: string;
    vendor_order_number: string;
    status: string;
    payout_status: string;
    subtotal: number;
    shipping_amount: number;
    total_amount: number;
    actual_delivery_date?: string;
  };
  created_at: string;
}

export default function SellerPayouts() {
  const [stats, setStats] = useState<SellerPayoutStats>({
    current_month: { total_orders: 0, gross_amount: 0, net_amount: 0, commission_amount: 0 },
    last_month: { total_orders: 0, gross_amount: 0, net_amount: 0, commission_amount: 0 },
    pending_requests: 0,
    completed_payouts: 0,
    available_balance: 0,
    pending_balance: 0
  });
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [unpaidOrders, setUnpaidOrders] = useState<UnpaidOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [payoutsLoading, setPayoutsLoading] = useState(false);
  const [unpaidOrdersLoading, setUnpaidOrdersLoading] = useState(false);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'requests' | 'payouts' | 'unpaid'>('overview');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // New request form state
  const [newRequest, setNewRequest] = useState({
    start_date: '',
    end_date: '',
    payout_method: 'bank_transfer' as 'bank_transfer' | 'upi' | 'cheque' | 'cash',
    payout_details: {
      account_number: '',
      ifsc_code: '',
      upi_id: '',
      bank_name: '',
      account_holder_name: '',
      cheque_number: ''
    },
    notes: ''
  });

  useEffect(() => {
    loadPayoutData();
  }, []);

  const loadPayoutData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await Promise.all([
        loadPayoutStats(),
        loadPayoutRequests(),
        loadPayouts(),
        loadUnpaidOrders()
      ]);
    } catch (error) {
      console.error('Error loading payout data:', error);
      setError('Failed to load payout data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadPayoutStats = async () => {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/retail/payouts/vendor/statistics`, {
        headers: getDefaultHeaders(),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success' && data.data) {
          setStats(data.data);
        } else {
          throw new Error(data.message || 'Failed to load statistics');
        }
      } else {
        throw new Error('Failed to load statistics');
      }
    } catch (error) {
      console.error('Error loading payout statistics:', error);
      // Set fallback data
      setStats({
        current_month: { total_orders: 0, gross_amount: 0, net_amount: 0, commission_amount: 0 },
        last_month: { total_orders: 0, gross_amount: 0, net_amount: 0, commission_amount: 0 },
        pending_requests: 0,
        completed_payouts: 0,
        available_balance: 0,
        pending_balance: 0
      });
    }
  };

  const loadPayoutRequests = async () => {
    try {
      setRequestsLoading(true);
      const response = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/retail/payouts/vendor/requests`, {
        headers: getDefaultHeaders(),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success' && data.data) {
          // Remove duplicates based on _id
          const requests = data.data.requests || [];
          const uniqueRequests = requests.filter((request: PayoutRequest, index: number, self: PayoutRequest[]) => 
            index === self.findIndex((r: PayoutRequest) => r._id === request._id)
          );
          
          // Debug: Check for duplicates
          if (requests.length !== uniqueRequests.length) {
            console.warn(`Found ${requests.length - uniqueRequests.length} duplicate payout requests`);
          }
          
          setPayoutRequests(uniqueRequests);
        } else {
          throw new Error(data.message || 'Failed to load payout requests');
        }
      } else {
        throw new Error('Failed to load payout requests');
      }
    } catch (error) {
      console.error('Error loading payout requests:', error);
      setPayoutRequests([]);
    } finally {
      setRequestsLoading(false);
    }
  };

  const loadPayouts = async () => {
    try {
      setPayoutsLoading(true);
      const response = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/retail/payouts/vendor/history`, {
        headers: getDefaultHeaders(),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success' && data.data) {
          // Remove duplicates based on _id
          const payouts = data.data.payouts || [];
          const uniquePayouts = payouts.filter((payout: Payout, index: number, self: Payout[]) => 
            index === self.findIndex((p: Payout) => p._id === payout._id)
          );
          
          // Debug: Check for duplicates
          if (payouts.length !== uniquePayouts.length) {
            console.warn(`Found ${payouts.length - uniquePayouts.length} duplicate payouts`);
          }
          
          setPayouts(uniquePayouts);
        } else {
          throw new Error(data.message || 'Failed to load payouts');
        }
      } else {
        throw new Error('Failed to load payouts');
      }
    } catch (error) {
      console.error('Error loading payouts:', error);
      setPayouts([]);
    } finally {
      setPayoutsLoading(false);
    }
  };

  const loadUnpaidOrders = async () => {
    try {
      setUnpaidOrdersLoading(true);
      const response = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/retail/payouts/vendor/unpaid-orders`, {
        headers: getDefaultHeaders(),
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success' && data.data) {
          // Remove duplicates based on order_id
          const orders = data.data.orders || [];
          const uniqueOrders = orders.filter((order: UnpaidOrder, index: number, self: UnpaidOrder[]) => 
            index === self.findIndex((o: UnpaidOrder) => o.order_id === order.order_id)
          );
          
          // Debug: Check for duplicates
          if (orders.length !== uniqueOrders.length) {
            console.warn(`Found ${orders.length - uniqueOrders.length} duplicate unpaid orders`);
          }
          
          setUnpaidOrders(uniqueOrders);
        } else {
          throw new Error(data.message || 'Failed to load unpaid orders');
        }
      } else {
        throw new Error('Failed to load unpaid orders');
      }
    } catch (error) {
      console.error('Error loading unpaid orders:', error);
      setUnpaidOrders([]);
    } finally {
      setUnpaidOrdersLoading(false);
    }
  };

  const createPayoutRequest = async () => {
    try {
      setError(null);
      setSuccess(null);

      if (!newRequest.start_date || !newRequest.end_date) {
        setError('Please select start and end dates');
        return;
      }

      if (!newRequest.payout_details.account_holder_name) {
        setError('Account holder name is required');
        return;
      }

      // Validate payout details based on method
      if (newRequest.payout_method === 'bank_transfer') {
        if (!newRequest.payout_details.account_number || !newRequest.payout_details.ifsc_code || !newRequest.payout_details.bank_name) {
          setError('Bank transfer requires account number, IFSC code, and bank name');
          return;
        }
      } else if (newRequest.payout_method === 'upi') {
        if (!newRequest.payout_details.upi_id) {
          setError('UPI transfer requires UPI ID');
          return;
        }
      } else if (newRequest.payout_method === 'cheque') {
        if (!newRequest.payout_details.cheque_number) {
          setError('Cheque payment requires cheque number');
          return;
        }
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/retail/payouts/vendor/request`, {
        method: 'POST',
        headers: {
          ...getDefaultHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          start_date: newRequest.start_date,
          end_date: newRequest.end_date,
          payout_method: newRequest.payout_method,
          payout_details: newRequest.payout_details,
          notes: newRequest.notes
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          setSuccess('Payout request created successfully!');
          setShowNewRequestModal(false);
          resetNewRequestForm();
          loadPayoutData(); // Refresh data
        } else {
          throw new Error(data.message || 'Failed to create payout request');
        }
      } else {
        const errorData = await response.json();
        // Use the detailed error message from backend if available
        const errorMessage = errorData.details ? `${errorData.message}\n\n${errorData.details}` : errorData.message;
        throw new Error(errorMessage || 'Failed to create payout request');
      }
    } catch (error: any) {
      console.error('Error creating payout request:', error);
      setError(error.message || 'Failed to create payout request');
    }
  };

  const resetNewRequestForm = () => {
    setNewRequest({
      start_date: '',
      end_date: '',
      payout_method: 'bank_transfer',
      payout_details: {
        account_number: '',
        ifsc_code: '',
        upi_id: '',
        bank_name: '',
        account_holder_name: '',
        cheque_number: ''
      },
      notes: ''
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'processing': return <AlertCircle className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      case 'failed': return <XCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <ProtectedRoute>

          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
          </div>
  
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
    
        <div className="space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <div>
               <h1 className="text-2xl font-bold text-gray-900">Payouts</h1>
               <p className="text-gray-600">Manage your earnings and withdrawal requests (Retail & Movies)</p>
            </div>
            <button
              onClick={() => setShowNewRequestModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Payout Request
            </button>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <div className="whitespace-pre-line">{error}</div>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
              {success}
            </div>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Available Balance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatINR(centsToINR(stats.available_balance))}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending Balance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatINR(centsToINR(stats.pending_balance))}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.pending_requests}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <CheckCircle className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Completed Payouts</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.completed_payouts}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Month</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Orders:</span>
                  <span className="font-medium">{stats.current_month.total_orders}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gross Amount:</span>
                  <span className="font-medium">{formatINR(centsToINR(stats.current_month.gross_amount))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Commission:</span>
                  <span className="font-medium">{formatINR(centsToINR(stats.current_month.commission_amount))}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-900 font-medium">Net Amount:</span>
                  <span className="text-green-600 font-bold">{formatINR(centsToINR(stats.current_month.net_amount))}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Last Month</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Orders:</span>
                  <span className="font-medium">{stats.last_month.total_orders}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Gross Amount:</span>
                  <span className="font-medium">{formatINR(centsToINR(stats.last_month.gross_amount))}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Commission:</span>
                  <span className="font-medium">{formatINR(centsToINR(stats.last_month.commission_amount))}</span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="text-gray-900 font-medium">Net Amount:</span>
                  <span className="text-green-600 font-bold">{formatINR(centsToINR(stats.last_month.net_amount))}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs with Movies quick view button */}
          <div className="bg-white rounded-lg shadow">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8 px-6">
                <button
                  onClick={() => setSelectedTab('overview')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    selectedTab === 'overview'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setSelectedTab('requests')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    selectedTab === 'requests'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Payout Requests ({payoutRequests.length})
                </button>
                <button
                  onClick={() => setSelectedTab('payouts')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    selectedTab === 'payouts'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Payout History ({payouts.length})
                </button>
                <button
                  onClick={() => setSelectedTab('unpaid')}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    selectedTab === 'unpaid'
                      ? 'border-green-500 text-green-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  Unpaid Orders ({unpaidOrders.length})
                </button>
                <button
                  onClick={async ()=>{
                    // Switch list to movie payout requests for seller
                    const res = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.MOVIES.PAYOUTS.SELLER.REQUESTS}`,{ headers: getDefaultHeaders() });
                    const data = await res.json();
                    if (data?.success) {
                      const mapped = (data.data?.requests||[]).map((r:any)=>({
                        _id: r._id,
                        request_id: r.request_id,
                        status: r.status,
                        amount_details: {
                          gross_amount: Number(r.amount_details?.gross_amount)||0,
                          commission_amount: Number(r.amount_details?.commission_amount)||0,
                          tax_amount: Number(r.amount_details?.tax_amount)||0,
                          processing_fee: Number(r.amount_details?.processing_fee)||0,
                          net_amount: Number(r.amount_details?.net_amount)||0,
                        },
                        payout_method: r.payout_method,
                        payout_details: r.payout_details,
                        order_details: {
                          total_orders: r.booking_details?.total_bookings||0,
                          order_ids: r.booking_details?.booking_ids||[],
                          order_numbers: [],
                          period_start: r.booking_details?.period_start,
                          period_end: r.booking_details?.period_end,
                        },
                        requested_at: r.created_at,
                      }));
                      setPayoutRequests(mapped);
                      setSelectedTab('requests');
                    }
                  }}
                  className={`py-4 px-2 border-b-2 font-medium text-sm border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300`}
                >
                  View Movie Requests
                </button>
              </nav>
            </div>

            <div className="p-6">
              {/* Payout Requests Tab */}
              {selectedTab === 'requests' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Payout Requests</h3>
                    <button
                      onClick={loadPayoutRequests}
                      disabled={requestsLoading}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${requestsLoading ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                  </div>

                  {requestsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
                      <p className="mt-2 text-gray-500">Loading payout requests...</p>
                    </div>
                  ) : payoutRequests.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No payout requests found</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Request ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amount
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Method
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Period
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Requested
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {payoutRequests.map((request, index) => (
                            <tr key={`${request._id}-${index}`}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {request.request_id}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatINR(centsToINR(request.amount_details.net_amount))}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                                  {getStatusIcon(request.status)}
                                  <span className="ml-1">{request.status}</span>
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {request.payout_method.replace('_', ' ')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatDate(request.order_details.period_start)} - {formatDate(request.order_details.period_end)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatDate(request.requested_at)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Payouts Tab */}
              {selectedTab === 'payouts' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Payout History</h3>
                    <button
                      onClick={loadPayouts}
                      disabled={payoutsLoading}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${payoutsLoading ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                  </div>

                  {payoutsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
                      <p className="mt-2 text-gray-500">Loading payouts...</p>
                    </div>
                  ) : payouts.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No payouts found</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Payout ID
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amount
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Method
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Processed
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Reference
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {payouts.map((payout, index) => (
                            <tr key={`${payout._id}-${index}`}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {payout.payout_id}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {formatINR(centsToINR(payout.amount_details.net_amount))}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payout.status)}`}>
                                  {getStatusIcon(payout.status)}
                                  <span className="ml-1">{payout.status}</span>
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {payout.payout_method.replace('_', ' ')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {payout.processed_at ? formatDate(payout.processed_at) : '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {payout.payment_reference || payout.payment_transaction_id || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* Unpaid Orders Tab */}
              {selectedTab === 'unpaid' && (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Unpaid Orders</h3>
                    <button
                      onClick={loadUnpaidOrders}
                      disabled={unpaidOrdersLoading}
                      className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${unpaidOrdersLoading ? 'animate-spin' : ''}`} />
                      Refresh
                    </button>
                  </div>

                  {unpaidOrdersLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto"></div>
                      <p className="mt-2 text-gray-500">Loading unpaid orders...</p>
                    </div>
                  ) : unpaidOrders.filter(order => order.vendor_order).length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No unpaid orders found</p>
                      <p className="text-sm text-gray-400 mt-2">
                        {unpaidOrders.length > 0 ? `${unpaidOrders.length} orders found but none have vendor order data` : 'No orders found'}
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Order Number
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Customer
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amount
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Delivered
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {unpaidOrders
                            .filter(order => order.vendor_order) // Filter out orders without vendor_order
                            .map((order, index) => (
                            <tr key={`${order.order_id}-${index}`}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {order.order_number}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {order.customer.fullName || `${order.customer.firstName || ''} ${order.customer.lastName || ''}`.trim() || order.customer.email}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {order.vendor_order ? formatINR(centsToINR(order.vendor_order.total_amount)) : 'N/A'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {order.vendor_order?.actual_delivery_date ? formatDate(order.vendor_order.actual_delivery_date) : '-'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.vendor_order?.payout_status || 'unknown')}`}>
                                  {getStatusIcon(order.vendor_order?.payout_status || 'unknown')}
                                  <span className="ml-1">{order.vendor_order?.payout_status || 'Unknown'}</span>
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* New Payout Request Modal */}
          {showNewRequestModal && (
            <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
              <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div className="mt-3">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">New Payout Request</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                      <input
                        type="date"
                        value={newRequest.start_date}
                        onChange={(e) => setNewRequest({...newRequest, start_date: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                      <input
                        type="date"
                        value={newRequest.end_date}
                        onChange={(e) => setNewRequest({...newRequest, end_date: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Payout Method</label>
                      <select
                        value={newRequest.payout_method}
                        onChange={(e) => setNewRequest({...newRequest, payout_method: e.target.value as any})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                      >
                        <option value="bank_transfer">Bank Transfer</option>
                        <option value="upi">UPI</option>
                        <option value="cheque">Cheque</option>
                        <option value="cash">Cash</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name</label>
                      <input
                        type="text"
                        value={newRequest.payout_details.account_holder_name}
                        onChange={(e) => setNewRequest({
                          ...newRequest, 
                          payout_details: {...newRequest.payout_details, account_holder_name: e.target.value}
                        })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                        placeholder="Enter account holder name"
                      />
                    </div>

                    {newRequest.payout_method === 'bank_transfer' && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                          <input
                            type="text"
                            value={newRequest.payout_details.account_number}
                            onChange={(e) => setNewRequest({
                              ...newRequest, 
                              payout_details: {...newRequest.payout_details, account_number: e.target.value}
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="Enter account number"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code</label>
                          <input
                            type="text"
                            value={newRequest.payout_details.ifsc_code}
                            onChange={(e) => setNewRequest({
                              ...newRequest, 
                              payout_details: {...newRequest.payout_details, ifsc_code: e.target.value}
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="Enter IFSC code"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                          <input
                            type="text"
                            value={newRequest.payout_details.bank_name}
                            onChange={(e) => setNewRequest({
                              ...newRequest, 
                              payout_details: {...newRequest.payout_details, bank_name: e.target.value}
                            })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                            placeholder="Enter bank name"
                          />
                        </div>
                      </>
                    )}

                    {newRequest.payout_method === 'upi' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                        <input
                          type="text"
                          value={newRequest.payout_details.upi_id}
                          onChange={(e) => setNewRequest({
                            ...newRequest, 
                            payout_details: {...newRequest.payout_details, upi_id: e.target.value}
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                          placeholder="Enter UPI ID"
                        />
                      </div>
                    )}

                    {newRequest.payout_method === 'cheque' && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cheque Number</label>
                        <input
                          type="text"
                          value={newRequest.payout_details.cheque_number}
                          onChange={(e) => setNewRequest({
                            ...newRequest, 
                            payout_details: {...newRequest.payout_details, cheque_number: e.target.value}
                          })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                          placeholder="Enter cheque number"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                      <textarea
                        value={newRequest.notes}
                        onChange={(e) => setNewRequest({...newRequest, notes: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
                        rows={3}
                        placeholder="Any additional notes..."
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 mt-6">
                    <button
                      onClick={() => {
                        setShowNewRequestModal(false);
                        resetNewRequestForm();
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={createPayoutRequest}
                      className="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-green-600 hover:bg-green-700"
                    >
                      Create Request
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
   
    </ProtectedRoute>
  );
} 