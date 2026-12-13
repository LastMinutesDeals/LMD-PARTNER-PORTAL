'use client';

import React from 'react';
import { CalendarDays, Mail, Phone, Users, Check, Clock, X } from 'lucide-react';

export interface AdminEnquiry {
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
  notified?: { vendor_email?: string; guest_email?: string };
}

interface Props {
  enquiry: AdminEnquiry;
  createdAt: string;
  villaName?: string;
  vendorName?: string;
  checkIn?: string;
  checkOut?: string;
}

const STATUS = {
  received: { label: 'Waiting for vendor', cls: 'bg-amber-50 border-amber-200 text-amber-800' },
  confirmed: { label: 'Confirmed by vendor', cls: 'bg-green-50 border-green-200 text-green-800' },
  not_available: { label: 'Declined: not available', cls: 'bg-red-50 border-red-200 text-red-800' },
  expired: { label: 'Expired: no response in 48 h', cls: 'bg-gray-100 border-gray-300 text-gray-700' },
} as const;

const inr = (n?: number) => (n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '-');
const date = (d?: string) => (d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-');
const dateTime = (d?: string) =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : null;

function Step({ state, title, sub }: { state: 'done' | 'current' | 'bad' | 'todo'; title: string; sub?: string | null }) {
  const icon =
    state === 'done' ? <Check className="h-4 w-4" /> : state === 'bad' ? <X className="h-4 w-4" /> : <Clock className="h-4 w-4" />;
  const dot =
    state === 'done'
      ? 'bg-green-600 text-white'
      : state === 'bad'
        ? 'bg-red-600 text-white'
        : state === 'current'
          ? 'bg-amber-500 text-white'
          : 'bg-gray-200 text-gray-500';
  return (
    <li className="flex items-start gap-3">
      <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${dot}`}>{icon}</span>
      <div>
        <p className={`text-sm font-medium ${state === 'todo' ? 'text-gray-400' : 'text-gray-900'}`}>{title}</p>
        {sub && <p className="text-xs text-gray-500">{sub}</p>}
      </div>
    </li>
  );
}

/** Read-only admin view of a villa booking enquiry: where it is, who has to act, what was paid. */
export default function EnquirySummary({ enquiry, createdAt, villaName, vendorName, checkIn, checkOut }: Props) {
  const status = enquiry.status || 'received';
  const st = STATUS[status];
  const pay = enquiry.offline_payment || {};
  const agreed = pay.agreed_amount || 0;
  const paid = pay.amount_paid || 0;
  const pct = agreed > 0 ? Math.min(100, Math.round((paid / agreed) * 100)) : 0;
  const g = enquiry.guests;
  const nights = checkIn && checkOut ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000)) : 0;

  const answered = status !== 'received';
  const declined = status === 'not_available' || status === 'expired';

  return (
    <section className="overflow-hidden rounded-lg bg-white shadow">
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-6 py-3 ${st.cls}`}>
        <h2 className="text-base font-semibold">Booking enquiry · {st.label}</h2>
        {villaName && (
          <p className="text-sm">
            {villaName}
            {vendorName ? ` · ${vendorName}` : ''}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
        {/* Progress */}
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">Progress</h3>
          <ol className="space-y-4">
            <Step state="done" title="Enquiry received" sub={dateTime(createdAt)} />
            <Step
              state={answered ? (declined ? 'bad' : 'done') : 'current'}
              title={
                status === 'confirmed'
                  ? 'Vendor confirmed'
                  : status === 'not_available'
                    ? 'Vendor said not available'
                    : status === 'expired'
                      ? 'Expired without response'
                      : 'Waiting for vendor to call the guest'
              }
              sub={dateTime(enquiry.responded_at)}
            />
            <Step
              state={status === 'confirmed' ? (pay.status === 'paid' ? 'done' : 'current') : 'todo'}
              title={
                pay.status === 'paid' ? 'Paid in full' : pay.status === 'partial' ? 'Part payment received' : 'Payment to be recorded'
              }
              sub={status === 'confirmed' && agreed ? `${inr(paid)} of ${inr(agreed)}` : null}
            />
          </ol>
        </div>

        {/* Guest + stay */}
        <div className="space-y-4">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Guest</h3>
            <p className="text-sm font-medium text-gray-900">{enquiry.contact?.name || '-'}</p>
            {enquiry.contact?.phone && (
              <a href={`tel:${enquiry.contact.phone}`} className="mt-1 flex items-center gap-2 text-sm text-blue-700 hover:underline">
                <Phone className="h-4 w-4" /> {enquiry.contact.phone}
              </a>
            )}
            {enquiry.contact?.email && (
              <p className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                <Mail className="h-4 w-4" /> {enquiry.contact.email}
              </p>
            )}
          </div>
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Stay</h3>
            <p className="flex items-center gap-2 text-sm text-gray-800">
              <CalendarDays className="h-4 w-4 text-gray-400" /> {date(checkIn)} to {date(checkOut)}
              {nights > 0 && <span className="text-gray-500">· {nights} night{nights === 1 ? '' : 's'}</span>}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm text-gray-800">
              <Users className="h-4 w-4 text-gray-400" /> {g?.adults ?? 0} adults, {g?.children ?? 0} children
            </p>
          </div>
          {enquiry.message && (
            <div>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Guest message</h3>
              <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-700">{enquiry.message}</p>
            </div>
          )}
        </div>

        {/* Payment + notifications */}
        <div className="space-y-4">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Offline payment</h3>
            {agreed > 0 ? (
              <>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-gray-600">Agreed</span>
                  <span className="font-semibold text-gray-900">{inr(agreed)}</span>
                </div>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-gray-600">Received</span>
                  <span className="font-semibold text-green-700">{inr(paid)}</span>
                </div>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-gray-600">Balance due</span>
                  <span className={`font-semibold ${agreed - paid > 0 ? 'text-red-700' : 'text-gray-900'}`}>{inr(Math.max(0, agreed - paid))}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200">
                  <div className="h-full rounded-full bg-green-600" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {pay.method ? `${pay.method} · ` : ''}
                  {pay.paid_at ? date(pay.paid_at) : ''}
                  {pay.note ? ` · ${pay.note}` : ''}
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-500">No price agreed yet. The vendor records it after the call.</p>
            )}
          </div>
          {enquiry.vendor_note && (
            <div>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">Vendor note</h3>
              <p className="rounded-md bg-gray-50 p-3 text-sm text-gray-700">{enquiry.vendor_note}</p>
            </div>
          )}
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Emails sent</h3>
            <ul className="space-y-1 text-sm">
              <li className={enquiry.notified?.vendor_email ? 'text-gray-700' : 'text-red-600'}>
                Vendor: {dateTime(enquiry.notified?.vendor_email) || 'not sent'}
              </li>
              <li className={enquiry.notified?.guest_email ? 'text-gray-700' : 'text-red-600'}>
                Guest: {dateTime(enquiry.notified?.guest_email) || 'not sent'}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
