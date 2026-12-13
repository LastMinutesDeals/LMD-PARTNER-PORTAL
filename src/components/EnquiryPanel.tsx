'use client';

import React, { useState } from 'react';
import { Phone, CheckCircle, XCircle, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { API_CONFIG, apiRequest } from '@/config/api';

export interface EnquiryData {
  status?: 'received' | 'confirmed' | 'not_available' | 'expired';
  guests?: { adults?: number; children?: number };
  contact?: { name?: string; phone?: string; email?: string };
  message?: string;
  vendor_note?: string;
  responded_at?: string;
  offline_payment?: {
    status?: 'unpaid' | 'partial' | 'paid';
    agreed_amount?: number;
    amount_paid?: number;
    method?: string;
    paid_at?: string;
    note?: string;
  };
  notified?: { vendor_email?: string; guest_email?: string; guest_confirmation?: string };
}

interface Props {
  orderId: string;
  enquiry: EnquiryData;
  checkIn?: string;
  checkOut?: string;
  onChanged: () => void;
  defaultAmount?: number; // prefill for agreed amount when none is saved yet (e.g. listed total)
  admin?: boolean; // admin acts directly, using admin endpoints; the summary card already shows guest details
}

const STATUS_LABEL: Record<string, string> = {
  received: 'Awaiting your response',
  confirmed: 'Confirmed',
  not_available: 'Declined: not available',
  expired: 'Expired (no response in 48 h)',
};

const inr = (n?: number) => (n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '-');
const day = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN') : '-');

/** Seller view of a price-enquiry booking: call the guest, confirm or decline, record offline payment. */
export default function EnquiryPanel({ orderId, enquiry, checkIn, checkOut, onChanged, admin, defaultAmount }: Props) {
  const base = `${API_CONFIG.ENDPOINTS.RETAIL.ORDERS}/admin/${orderId}`;
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const pay = enquiry.offline_payment || {};
  const [payForm, setPayForm] = useState({
    agreed_amount: pay.agreed_amount ?? defaultAmount ?? '',
    amount_paid: pay.amount_paid || pay.agreed_amount || defaultAmount || '',
    method: pay.method || 'Cash',
    paid_at: pay.paid_at ? pay.paid_at.slice(0, 10) : new Date().toISOString().slice(0, 10),
    note: pay.note ?? '',
  });

  const call = async (endpoint: string, body: object, okMsg: string, method = 'PUT') => {
    setBusy(true);
    try {
      const res = await apiRequest(endpoint, { method, body: JSON.stringify(body) });
      if (res && (res.success || (res as any).status === 'success')) {
        toast.success(okMsg);
        onChanged();
      } else {
        toast.error(res?.message || 'Request failed');
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  };

  const respond = (outcome: 'confirmed' | 'not_available') =>
    call(admin ? `${base}/enquiry-response` : API_CONFIG.ENDPOINTS.RETAIL.SELLER_ENQUIRY_RESPONSE(orderId), { outcome, note }, admin && outcome === 'confirmed' ? 'Booking confirmed. Send the guest email when ready.' : 'Guest notified by email');

  const savePayment = (e: React.FormEvent) => {
    e.preventDefault();
    call(
      admin ? `${base}/enquiry-payment` : API_CONFIG.ENDPOINTS.RETAIL.SELLER_ENQUIRY_PAYMENT(orderId),
      { ...payForm, agreed_amount: Number(payForm.agreed_amount), amount_paid: Number(payForm.amount_paid) },
      'Payment recorded'
    );
  };

  const received = enquiry.status === 'received';
  const confirmed = enquiry.status === 'confirmed';
  const balance = Math.max(0, (pay.agreed_amount || 0) - (pay.amount_paid || 0));
  const field = 'w-full px-3 py-2 border border-gray-300 rounded-md text-sm';

  return (
    <div className={`bg-white rounded-lg shadow p-6 space-y-5 ${admin ? '' : 'border-l-4 border-amber-500'}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-gray-900">Booking enquiry</h2>
        <span className="px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
          {STATUS_LABEL[enquiry.status || 'received']}
        </span>
      </div>

      {!admin && <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-gray-500">Guest</p>
          <p className="font-medium text-gray-900">{enquiry.contact?.name}</p>
          <p className="text-gray-700">{enquiry.contact?.email}</p>
          {enquiry.contact?.phone && (
            <a
              href={`tel:${enquiry.contact.phone}`}
              className="mt-2 inline-flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700"
            >
              <Phone className="h-4 w-4" /> Call {enquiry.contact.phone}
            </a>
          )}
        </div>
        <div className="space-y-1">
          <p><span className="text-gray-500">Stay:</span> {day(checkIn)} to {day(checkOut)}</p>
          <p>
            <span className="text-gray-500">Guests:</span> {enquiry.guests?.adults ?? 0} adults,{' '}
            {enquiry.guests?.children ?? 0} children
          </p>
          {enquiry.message && <p><span className="text-gray-500">Message:</span> {enquiry.message}</p>}
          {enquiry.vendor_note && <p><span className="text-gray-500">Your note:</span> {enquiry.vendor_note}</p>}
        </div>
      </div>}

      {received && (
        <div className="space-y-3 border-t pt-4">
          <p className="text-sm text-gray-600">
            Call the guest, agree the price, then confirm or decline. The guest is emailed either way.
          </p>
          <textarea
            className={field}
            rows={2}
            maxLength={500}
            placeholder="Optional note to the guest"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <button
              disabled={busy}
              onClick={() => respond('confirmed')}
              className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <CheckCircle className="h-4 w-4" /> Confirm booking
            </button>
            <button
              disabled={busy}
              onClick={() => respond('not_available')}
              className="inline-flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              <XCircle className="h-4 w-4" /> Not available
            </button>
          </div>
        </div>
      )}

      {confirmed && admin && (
        <div className="flex flex-wrap items-center gap-3 border-t pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              call(`${base}/enquiry-confirmation-email`, {}, 'Confirmation email sent to guest', 'POST')
            }
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            <Mail className="h-4 w-4" />
            {enquiry.notified?.guest_confirmation ? 'Resend confirmation email' : 'Send confirmation email to guest'}
          </button>
          <span className="text-sm text-gray-600">
            {enquiry.notified?.guest_confirmation
              ? `Last sent ${new Date(enquiry.notified.guest_confirmation).toLocaleString('en-IN')}`
              : 'Not sent yet'}
          </span>
        </div>
      )}

      {confirmed && (
        <form onSubmit={savePayment} className="space-y-3 border-t pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-gray-900">Offline payment</h3>
            <span className="text-sm text-gray-600">
              {(pay.status || 'unpaid').toUpperCase()} | Paid {inr(pay.amount_paid)} of {inr(pay.agreed_amount)}
              {pay.agreed_amount ? ` | Balance ${inr(balance)}` : ''}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="text-xs text-gray-600">
              Agreed amount (₹)
              <input type="number" min={1} required className={field} value={payForm.agreed_amount}
                onChange={(e) => setPayForm({ ...payForm, agreed_amount: e.target.value })} />
            </label>
            <label className="text-xs text-gray-600">
              Amount received so far (₹)
              <input type="number" min={0} required className={field} value={payForm.amount_paid}
                onChange={(e) => setPayForm({ ...payForm, amount_paid: e.target.value })} />
            </label>
            <label className="text-xs text-gray-600">
              Method
              <input className={field} placeholder="UPI, cash, bank..." maxLength={40} value={payForm.method}
                onChange={(e) => setPayForm({ ...payForm, method: e.target.value })} />
            </label>
            <label className="text-xs text-gray-600">
              Date
              <input type="date" className={field} value={payForm.paid_at}
                onChange={(e) => setPayForm({ ...payForm, paid_at: e.target.value })} />
            </label>
          </div>
          <input className={field} placeholder="Payment note (optional)" maxLength={300} value={payForm.note}
            onChange={(e) => setPayForm({ ...payForm, note: e.target.value })} />
          <button
            type="submit"
            disabled={busy}
            className="rounded-md bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black disabled:opacity-60"
          >
            Save payment
          </button>
        </form>
      )}
    </div>
  );
}
