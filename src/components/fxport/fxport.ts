// Shared types and helpers for the FX-Port admin pages.
export interface FxPortStay {
  roomName?: string | null;
  beddingType?: string | null;
  meal?: string | null;
  freeCancellationBefore?: string | null;
  policies?: Array<Record<string, any>>;
  deposit?: unknown;
  noShow?: unknown;
  supplierCurrency?: string | null;
  agencyCurrency?: string | null;
  originalPrice?: number | null;
  agencyCommission?: number | null;
  totalPrice?: number | null;
  taxes?: Array<{ name: string; included: boolean; amount?: number | null; currency?: string | null }>;
}

export interface FxPortPayment {
  id: string;
  status?: string;
  amount?: number | string | null;
  refundedAmount?: number | string | null;
  cashfreeOrderId?: string | null;
  cashfreeReferenceId?: string | null;
  capturedAt?: string | null;
  refunds?: Array<{ id?: string | null; status?: string | null; amount?: number | null; processedAt?: string | null }>;
}

export interface FxPortBooking {
  _id: string;
  hotelId?: string;
  hotelName: string;
  checkIn: string;
  checkOut: string;
  guests?: Array<{ adults: number; children?: number[] }>;
  status: string;
  partnerOrderId?: string; // FX-Port booking id
  orderId?: number | string;
  orderIdInternal?: string | null;
  orderNumber?: string;
  converted_amount?: number | null;
  confirmedAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
  bookingFormExpiresAt?: string | null;
  statusCheckedAt?: string | null;
  bookRequestedAt?: string | null;
  contact?: { name?: string; email?: string; phone?: string };
  roomGuestDetails?: Array<{
    roomNumber?: number;
    leadGuest?: { firstName?: string; lastName?: string };
    adults?: Array<{ first_name?: string; last_name?: string; firstName?: string; lastName?: string }>;
    children?: Array<{ first_name?: string; last_name?: string; firstName?: string; lastName?: string; age?: number }>;
  }>;
  prebook?: { priceChanged?: boolean; createdAt?: string } | null;
  stay?: FxPortStay | null;
  cancellation?: {
    cancelledAt?: string;
    refund?: {
      cancellationType?: string;
      type?: string;
      agencyAmount?: number | null;
      travelerAmount?: number | null;
      currency?: string | null;
      providerAmount?: number | null;
      providerCurrency?: string | null;
    };
  };
  customer?: { firstName?: string; lastName?: string; email?: string; phone?: string } | null;
  fxport?: {
    supplierStatus?: string;
    currency?: string;
    supplierAmount?: number;
    supplierNetAmount?: number;
    voucherUrlNoPrice?: string;
    voucherRetrievedAt?: string;
    bookSubmitted?: boolean;
    priceConverted?: boolean;
    customerRefundComplete?: boolean;
    priceAcceptedPaise?: number;
    cashfreeOrderId?: string;
    refundKind?: string;
    customerRefundAmount?: number;
  };
}

export const STATUS_COLORS: Record<string, string> = {
  FORM_CREATED: 'bg-gray-100 text-gray-800',
  PAYMENT_PENDING: 'bg-yellow-100 text-yellow-800',
  PAYMENT_SUCCESS: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
};

export const SUPPLIER_STATUSES = ['pending', 'confirmed', 'failed', 'refunded', 'partial_refund', 'cancelled'];

export const guestName = (b: FxPortBooking) =>
  b.contact?.name || `${b.customer?.firstName || ''} ${b.customer?.lastName || ''}`.trim() || '—';

export const money = (amount?: number | string | null, currency?: string | null) =>
  amount == null || amount === '' || Number.isNaN(Number(amount))
    ? '—'
    : `${currency ? `${currency} ` : ''}${Number(amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export const when = (value?: string | null) => (value ? new Date(value).toLocaleString() : '—');
