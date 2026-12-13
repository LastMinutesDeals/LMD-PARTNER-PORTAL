// Shared types and helpers for the Duffel admin pages.
export interface DuffelBooking {
  bookingId: string; // LMD-XXXXXXXX
  status: string;
  orderNumber?: string | null;
  hotel?: { name?: string; hotelId?: string };
  room?: { name?: string };
  dates?: { checkin: string; checkout: string };
  guest?: { firstName?: string; lastName?: string; email?: string; phone?: string };
  customer?: { firstName?: string; lastName?: string; email?: string } | null;
  price?: number; // INR the guest paid
  supplierStatus?: string | null;
  supplierBookingId?: string | null;
  duffel?: { bookingId?: string | null; reference?: string | null; supplierAmount?: number; supplierCurrency?: string; payAtProperty?: number };
  createdAt: string;
}

export const STATUS_COLORS: Record<string, string> = {
  PROCESSING: 'bg-blue-100 text-blue-800',
  CONFIRMED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
};

export const guestName = (b: DuffelBooking) =>
  `${b.guest?.firstName || ''} ${b.guest?.lastName || ''}`.trim() || `${b.customer?.firstName || ''} ${b.customer?.lastName || ''}`.trim() || '—';

export const money = (amount?: number | null, currency?: string | null) =>
  amount == null ? '—' : `${currency ? `${currency} ` : ''}${Number(amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

export const when = (value?: string) => (value ? new Date(value).toLocaleString() : '—');
