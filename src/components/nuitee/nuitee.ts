// Shared types and helpers for the Nuitee admin pages.
export interface NuiteeBooking {
  _id: string;
  hotelId?: string;
  hotelName: string;
  checkIn: string;
  checkOut: string;
  guests?: Array<{ adults: number; children?: number[] }>;
  status: string;
  partnerOrderId?: string;
  orderNumber?: string; // short display id, for example LMDN20261116F9892
  converted_amount?: number | null;
  confirmedAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
  contact?: { name?: string; email?: string; phone?: string };
  roomGuestDetails?: Array<{ roomNumber?: number; leadGuest?: { firstName?: string; lastName?: string }; adults?: Array<{ first_name?: string; last_name?: string; firstName?: string; lastName?: string }> }>;
  prebook?: { priceChanged?: boolean; createdAt?: string; roomName?: string } | null;
  cancellation?: {
    cancelledAt?: string;
    refund?: { status?: string; cancellationFee?: number | null; refundAmount?: number | null; currency?: string | null; customerRefundComplete?: boolean };
  };
  customer?: { firstName?: string; lastName?: string; email?: string; phone?: string } | null;
  nuitee?: {
    offerId?: string;
    prebookId?: string;
    transactionId?: string;
    bookingId?: string;
    clientReference?: string;
    supplierStatus?: string;
    supplierAmount?: number;
    supplierCurrency?: string;
    hotelConfirmationCode?: string;
    checkInInstructions?: string;
    bookSubmitted?: boolean;
    priceConverted?: boolean;
    priceChanged?: boolean;
    customerRefundComplete?: boolean;
    supplierRefundAmount?: number;
    supplierRefundCurrency?: string;
    supplierCancellationFee?: number;
  };
}

export const STATUS_COLORS: Record<string, string> = {
  FORM_CREATED: 'bg-gray-100 text-gray-800',
  DETAILS_FILLED: 'bg-yellow-100 text-yellow-800',
  PAYMENT_PENDING: 'bg-yellow-100 text-yellow-800',
  PAYMENT_SUCCESS: 'bg-blue-100 text-blue-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  PAYMENT_FAILED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
};

export const guestName = (b: NuiteeBooking) =>
  b.contact?.name || `${b.customer?.firstName || ''} ${b.customer?.lastName || ''}`.trim() || '—';

export const money = (amount?: number | null, currency?: string | null) =>
  amount == null ? '—' : `${currency ? `${currency} ` : ''}${Number(amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export const when = (value?: string) => (value ? new Date(value).toLocaleString() : '—');
