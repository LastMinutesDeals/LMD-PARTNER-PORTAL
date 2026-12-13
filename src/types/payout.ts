// Utility function to convert cents to INR
export const centsToINR = (cents: number | string | Decimal128): number => {
  try {
    if (typeof cents === 'number') return cents / 100;
    if (typeof cents === 'string') return parseFloat(cents) / 100;
    if (cents && typeof cents === 'object' && '$numberDecimal' in cents) {
      return parseFloat(cents.$numberDecimal) / 100;
    }
    return 0;
  } catch (error) {
    console.error('Error converting cents to INR:', error, cents);
    return 0;
  }
};

// Utility function to format INR amount
export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

// Utility function to get user's full name
export const getUserFullName = (user: { firstName?: string; lastName?: string; fullName?: string }): string => {
  if (user.fullName) return user.fullName;
  if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`;
  if (user.firstName) return user.firstName;
  if (user.lastName) return user.lastName;
  return 'Unknown User';
};

export interface PayoutStats {
  totalPayouts: number;
  pendingRequests: number;
  completedPayouts: number;
  totalAmount: number;
  monthlyGrowth: number;
  averageProcessingTime: number;
}

export interface Decimal128 {
  $numberDecimal: string;
}

export interface PayoutRequest {
  _id: string;
  request_id: string;
  vendor_store_id: string | {
    _id: string;
    vendor_id: string;
    store_name: string;
    fullAddress: string;
    logoUrl: string | null;
    bannerUrl: string | null;
    carouselUrls: string[];
    galleryUrls: string[];
    id: string;
  };
  vendor_id: string;
  vendor_name?: string; // For backward compatibility
  status: 'pending' | 'approved' | 'rejected' | 'cancelled' | 'completed' | 'failed';
  amount_details: {
    gross_amount: number | Decimal128;
    commission_amount: number | Decimal128;
    tax_amount: number | Decimal128;
    processing_fee: number | Decimal128;
    net_amount: number | Decimal128;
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
  requested_by: {
    _id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    fullName?: string;
    id: string;
  };
  requested_at: string;
  order_details: {
    total_orders: number;
    order_ids: string[];
    order_numbers: string[];
    period_start: string;
    period_end: string;
  };
  notes?: string;
  currency: string;
  minimum_payout_amount: number | Decimal128;
  created_at: string;
  updated_at: string;
  __v: number;
  request_id_virtual: string;
  id: string;
}

export interface PayoutStatisticsResponse {
  totalPayouts: number;
  pendingRequests: number;
  completedPayouts: number;
  totalAmount: number;
  monthlyGrowth: number;
  averageProcessingTime: number;
}

export interface PayoutRequestsResponse {
  requests: PayoutRequest[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ProcessPayoutData {
  payout_request_id: string;
  status: 'completed' | 'failed';
  payment_transaction_id?: string;
  payment_reference?: string;
  failure_reason?: string;
  notes?: string;
}

export interface ReviewPayoutRequestData {
  action: 'approve' | 'reject';
  rejection_reason?: string;
  notes?: string;
}

export interface VendorOrder {
  vendor_store_id: string;
  vendor_order_number: string;
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payout_status: 'pending' | 'paid' | 'failed';
  payout_id?: string;
  payout_request_id?: string;
  paid_out_at?: string;
  subtotal: number | Decimal128;
  shipping_amount: number | Decimal128;
  total_amount: number | Decimal128;
  estimated_delivery_date?: string;
  actual_delivery_date?: string;
  updated_at: string;
}

export interface UnpaidOrder {
  order_id: string;
  order_number: string;
  customer: {
    _id: string;
    firstName?: string;
    lastName?: string;
    fullName?: string;
    email: string;
  };
  vendor_order: VendorOrder;
  created_at: string;
  updated_at: string;
}

export interface UnpaidOrdersResponse {
  orders: UnpaidOrder[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
} 