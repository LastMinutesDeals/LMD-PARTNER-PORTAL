'use client';

import { ReactNode, useState } from 'react';
import { BedDouble, CalendarDays, Check, Copy, CreditCard, Info, ShieldCheck, Users } from 'lucide-react';

// One plain shape for a Nuitee booking, used by the Nuitee bookings page and the orders page.
// Everything is optional: the orders page only gets part of it.
export interface NuiteeStay {
  roomName?: string | null;
  boardName?: string | null;
  adults?: number | null;
  children?: number | null;
  refundable?: boolean;
  cancellationPolicies?: Array<{ cancelTime?: string | null; amount?: number | null; currency?: string | null }>;
  hotelRemarks?: string[];
  remarks?: string | null;
  taxes?: Array<{ included?: boolean; description?: string | null; amount?: number | null; currency?: string | null }>;
  price?: number | null;
  currency?: string | null;
  suggestedSellingPrice?: number | null;
}

export interface NuiteeDetailData {
  orderNumber?: string | null;
  hotelName?: string | null;
  hotelId?: string | null;
  checkIn?: string | null;
  checkOut?: string | null;
  guests?: Array<{ adults: number; children?: number[] }>;
  roomGuestDetails?: Array<{
    roomNumber?: number;
    leadGuest?: { firstName?: string; lastName?: string };
    adults?: Array<{ first_name?: string; last_name?: string; firstName?: string; lastName?: string }>;
    children?: Array<{ first_name?: string; last_name?: string; firstName?: string; lastName?: string; age?: number }>;
  }>;
  contact?: { name?: string | null; email?: string | null; phone?: string | null };
  status?: string | null;
  supplierStatus?: string | null;
  supplierBookingId?: string | null;
  hotelConfirmationCode?: string | null;
  clientReference?: string | null;
  prebookId?: string | null;
  transactionId?: string | null;
  offerId?: string | null;
  checkInInstructions?: string | null;
  supplierAmount?: number | null;
  supplierCurrency?: string | null;
  customerAmount?: number | null;
  priceChanged?: boolean;
  stay?: NuiteeStay | null;
  failureReason?: string | null;
  confirmedAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  cancellation?: {
    cancelledAt?: string | null;
    refund?: { status?: string; cancellationFee?: number | null; refundAmount?: number | null; currency?: string | null; customerRefundComplete?: boolean } | null;
  } | null;
  customerRefundComplete?: boolean;
  webhookEventsSeen?: number;
  // What Nuitee itself says right now (admin booking page only).
  live?: {
    status?: string | null;
    bookingId?: string | null;
    hotelConfirmationCode?: string | null;
    clientReference?: string | null;
    price?: number | null;
    currency?: string | null;
    checkin?: string | null;
    checkout?: string | null;
    holder?: string | null;
    guestCount?: number | null;
    refundable?: boolean | null;
    cancellationFee?: number | null;
    paymentStatus?: string | null;
    hotelName?: string | null;
    checkinTime?: string | null;
    checkoutTime?: string | null;
    error?: string | null;
  } | null;
}

const num = (amount?: number | null, currency?: string | null) =>
  amount == null ? '—' : `${currency ? `${currency} ` : ''}${Number(amount).toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

const when = (value?: string | null) => (value ? new Date(value).toLocaleString() : '—');

const nightsBetween = (a?: string | null, b?: string | null) => {
  if (!a || !b) return null;
  const n = Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const prettyDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—';

export function Card({ title, icon, children, className = '' }: { title: string; icon?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`bg-white shadow rounded-lg ${className}`}>
      <h2 className="px-5 py-3 border-b text-sm font-semibold text-gray-900 flex items-center gap-2">
        {icon}
        {title}
      </h2>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Field({ label, value, mono, copy }: { label: string; value?: ReactNode; mono?: boolean; copy?: string | null }) {
  const [copied, setCopied] = useState(false);
  const empty = value === undefined || value === null || value === '';
  return (
    <div className="min-w-0">
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className={`mt-0.5 text-sm text-gray-900 break-words flex items-center gap-1.5 ${mono ? 'font-mono text-xs' : ''}`}>
        <span className="min-w-0 break-all">{empty ? '—' : value}</span>
        {copy && (
          <button
            type="button"
            title="Copy"
            onClick={() => {
              navigator.clipboard?.writeText(copy);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="shrink-0 text-gray-400 hover:text-gray-700"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        )}
      </dd>
    </div>
  );
}

export function Badge({ children, tone }: { children: ReactNode; tone: 'green' | 'red' | 'gray' | 'amber' | 'blue' }) {
  const tones = {
    green: 'bg-green-100 text-green-800',
    red: 'bg-red-100 text-red-800',
    gray: 'bg-gray-100 text-gray-700',
    amber: 'bg-amber-100 text-amber-800',
    blue: 'bg-blue-100 text-blue-800',
  };
  return <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full ${tones[tone]}`}>{children}</span>;
}

const guestLabel = (g?: { first_name?: string; last_name?: string; firstName?: string; lastName?: string }) =>
  `${g?.first_name || g?.firstName || ''} ${g?.last_name || g?.lastName || ''}`.trim() || '—';

export default function NuiteeBookingDetail({ data }: { data: NuiteeDetailData }) {
  const nights = nightsBetween(data.checkIn, data.checkOut);
  const stay = data.stay;
  const rooms = data.roomGuestDetails || [];
  const refund = data.cancellation?.refund;
  const cancelled = Boolean(data.cancellation?.cancelledAt) || refund != null;
  const included = (stay?.taxes || []).filter((t) => t.included);
  const extra = (stay?.taxes || []).filter((t) => !t.included);
  const live = data.live;

  return (
    <div className="space-y-6 text-black">
      {data.failureReason && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
          <span className="font-semibold">Booking problem:</span> {data.failureReason}
        </div>
      )}

      {/* Stay */}
      <Card title="Stay" icon={<BedDouble className="h-4 w-4 text-orange-600" />}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-lg bg-orange-50/60 border border-orange-100 p-4">
          <div>
            <p className="text-xs text-gray-500">Check-in</p>
            <p className="text-sm font-semibold text-gray-900">{prettyDate(data.checkIn)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Check-out</p>
            <p className="text-sm font-semibold text-gray-900">{prettyDate(data.checkOut)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Length of stay</p>
            <p className="text-sm font-semibold text-gray-900">
              {nights ? `${nights} night${nights === 1 ? '' : 's'}` : '—'}
              {data.guests?.length ? ` · ${data.guests.length} room${data.guests.length === 1 ? '' : 's'}` : ''}
            </p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
          <Field label="Hotel" value={data.hotelName} />
          <Field label="Room" value={stay?.roomName} />
          <Field label="Board" value={stay?.boardName} />
          <Field
            label="Occupancy"
            value={
              data.guests?.length
                ? data.guests
                    .map((g, i) => `Room ${i + 1}: ${g.adults} adult${g.adults === 1 ? '' : 's'}${g.children?.length ? ` + ${g.children.length} child (${g.children.join(', ')})` : ''}`)
                    .join(' · ')
                : null
            }
          />
          <Field label="Hotel id" value={data.hotelId} mono />
          <div>
            <dt className="text-xs text-gray-500">Cancellation</dt>
            <dd className="mt-0.5">
              {stay ? (
                stay.refundable ? <Badge tone="green">Free cancellation</Badge> : <Badge tone="red">Non-refundable</Badge>
              ) : (
                <span className="text-sm text-gray-900">—</span>
              )}
            </dd>
          </div>
        </dl>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Guests */}
        <Card title="Guests and contact" icon={<Users className="h-4 w-4 text-blue-600" />}>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-4">
            <Field label="Contact name" value={data.contact?.name} />
            <Field label="Email" value={data.contact?.email} copy={data.contact?.email} />
            <Field label="Phone" value={data.contact?.phone} copy={data.contact?.phone} />
          </dl>
          {rooms.length ? (
            <div className="space-y-3">
              {rooms.map((room, i) => (
                <div key={i} className="rounded-lg border border-gray-200">
                  <p className="px-3 py-1.5 text-xs font-semibold text-gray-600 bg-gray-50 rounded-t-lg">Room {room.roomNumber || i + 1}</p>
                  <ul className="divide-y divide-gray-100 text-sm">
                    {(room.adults || []).map((a, j) => (
                      <li key={`a${j}`} className="px-3 py-2 flex justify-between gap-3">
                        <span>{guestLabel(a)}</span>
                        <span className="text-xs text-gray-500">{j === 0 ? 'Lead adult' : 'Adult'}</span>
                      </li>
                    ))}
                    {(room.children || []).map((c, j) => (
                      <li key={`c${j}`} className="px-3 py-2 flex justify-between gap-3">
                        <span>{guestLabel(c)}</span>
                        <span className="text-xs text-gray-500">Child{c.age != null ? `, ${c.age} yrs` : ''}</span>
                      </li>
                    ))}
                    {!room.adults?.length && !room.children?.length && room.leadGuest && (
                      <li className="px-3 py-2">{guestLabel(room.leadGuest)}</li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No guest names saved yet.</p>
          )}
        </Card>

        {/* Supplier */}
        <Card title="Supplier (Nuitee)" icon={<ShieldCheck className="h-4 w-4 text-green-600" />}>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            {data.orderNumber && <Field label="LMD order id" value={data.orderNumber} mono copy={data.orderNumber} />}
            <Field label="Nuitee booking id" value={data.supplierBookingId} mono copy={data.supplierBookingId} />
            <Field label="Hotel confirmation code" value={data.hotelConfirmationCode} copy={data.hotelConfirmationCode} />
            <div>
              <dt className="text-xs text-gray-500">Nuitee status</dt>
              <dd className="mt-0.5">
                {data.supplierStatus ? (
                  <Badge tone={data.supplierStatus === 'CONFIRMED' ? 'green' : data.supplierStatus.startsWith('CANCEL') ? 'gray' : 'blue'}>{data.supplierStatus}</Badge>
                ) : (
                  <span className="text-sm">—</span>
                )}
              </dd>
            </div>
            <Field label="Client reference" value={data.clientReference} mono copy={data.clientReference} />
            <Field label="Prebook id" value={data.prebookId} mono copy={data.prebookId} />
            <Field label="Payment transaction" value={data.transactionId} mono copy={data.transactionId} />
            {data.offerId !== undefined && <Field label="Offer id" value={data.offerId ? `${data.offerId.slice(0, 18)}...` : null} mono />}
            {data.webhookEventsSeen !== undefined && <Field label="Webhook events received" value={data.webhookEventsSeen} />}
          </dl>
          {data.checkInInstructions && (
            <div className="mt-4 flex gap-2 rounded-lg bg-blue-50 border border-blue-100 p-3 text-sm text-blue-900">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{data.checkInInstructions}</span>
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pricing */}
        <Card title="Pricing and payment" icon={<CreditCard className="h-4 w-4 text-purple-600" />}>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <Field label="Charged to guest by Nuitee" value={num(data.supplierAmount ?? stay?.price, data.supplierCurrency || stay?.currency)} />
            <Field label="Price shown on LMD (INR)" value={num(data.customerAmount, 'INR')} />
            {stay?.suggestedSellingPrice != null && <Field label="Suggested selling price" value={num(stay.suggestedSellingPrice, stay.currency)} />}
            <Field label="Price changed at prebook" value={data.priceChanged ? 'Yes' : 'No'} />
          </dl>
          {(included.length > 0 || extra.length > 0) && (
            <div className="mt-4 text-sm">
              <p className="text-xs font-semibold text-gray-600 mb-1">Taxes and fees</p>
              <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                {[...included, ...extra].map((t, i) => (
                  <li key={i} className="px-3 py-1.5 flex justify-between gap-3">
                    <span>
                      {t.description || 'Tax'}{' '}
                      <span className="text-xs text-gray-400">{t.included ? '(included)' : '(pay at hotel)'}</span>
                    </span>
                    <span>{num(t.amount, t.currency)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-4 text-xs text-gray-500">
            The guest paid Nuitee directly in its payment gateway. LMD does not hold this money, so there is no LMD payment record.
          </p>
        </Card>

        {/* Cancellation */}
        <Card title="Cancellation and refund" icon={<CalendarDays className="h-4 w-4 text-red-600" />}>
          {stay?.cancellationPolicies?.length ? (
            <div className="mb-4">
              <p className="text-xs font-semibold text-gray-600 mb-1">Cancellation policy</p>
              <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 text-sm">
                {stay.cancellationPolicies.map((p, i) => (
                  <li key={i} className="px-3 py-2">
                    After <span className="font-medium">{p.cancelTime ? `${p.cancelTime} (GMT)` : 'check-in'}</span>, the fee is{' '}
                    <span className="font-medium">{num(p.amount, p.currency)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mb-4 text-sm text-gray-600">{stay?.refundable ? 'Free cancellation until check-in.' : stay ? 'No refund if cancelled.' : 'No policy stored.'}</p>
          )}
          {(stay?.hotelRemarks || []).length > 0 && (
            <ul className="mb-4 list-disc pl-5 text-sm text-gray-700">
              {stay!.hotelRemarks!.map((r, i) => <li key={i}>{r}</li>)}
            </ul>
          )}
          {cancelled ? (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 rounded-lg bg-gray-50 border border-gray-200 p-4">
              <Field label="Cancelled at" value={when(data.cancellation?.cancelledAt)} />
              <Field label="Cancellation fee" value={num(refund?.cancellationFee, refund?.currency)} />
              <Field label="Refund from Nuitee" value={num(refund?.refundAmount, refund?.currency)} />
              <div>
                <dt className="text-xs text-gray-500">Guest refund</dt>
                <dd className="mt-0.5">
                  {data.customerRefundComplete || refund?.customerRefundComplete ? <Badge tone="green">Completed</Badge> : <Badge tone="amber">To confirm with Nuitee</Badge>}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-gray-500">This booking has not been cancelled.</p>
          )}
        </Card>
      </div>

      {/* Timeline + live */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Timeline">
          <ol className="relative border-l border-gray-200 ml-2 space-y-4 text-sm">
            {[
              { label: 'Booking created', at: data.createdAt },
              { label: 'Confirmed by Nuitee', at: data.confirmedAt },
              { label: 'Cancelled', at: data.cancellation?.cancelledAt },
              { label: 'Last updated', at: data.updatedAt },
            ]
              .filter((e) => e.at)
              .map((e) => (
                <li key={e.label} className="ml-4">
                  <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-orange-400 border-2 border-white" />
                  <p className="font-medium text-gray-900">{e.label}</p>
                  <p className="text-xs text-gray-500">{when(e.at)}</p>
                </li>
              ))}
          </ol>
        </Card>

        {live !== undefined && (
          <Card title="Right now at Nuitee" icon={<ShieldCheck className="h-4 w-4 text-green-600" />}>
            {live && !live.error ? (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-xs text-gray-500">Status at Nuitee</dt>
                  <dd className="mt-0.5">
                    {live.status ? <Badge tone={live.status === 'CONFIRMED' ? 'green' : live.status.startsWith('CANCEL') ? 'gray' : 'blue'}>{live.status}</Badge> : <span className="text-sm">—</span>}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-gray-500">Guest payment</dt>
                  <dd className="mt-0.5">
                    {live.paymentStatus ? <Badge tone={live.paymentStatus === 'succeeded' ? 'green' : 'amber'}>{live.paymentStatus === 'succeeded' ? 'Paid' : live.paymentStatus}</Badge> : <span className="text-sm">—</span>}
                  </dd>
                </div>
                <Field label="Booking id" value={live.bookingId} mono />
                <Field label="Hotel confirmation" value={live.hotelConfirmationCode} />
                <Field label="Holder" value={live.holder} />
                <Field label="Dates" value={live.checkin && live.checkout ? `${live.checkin} → ${live.checkout}` : null} />
                <Field label="Check-in / check-out time" value={live.checkinTime || live.checkoutTime ? `from ${live.checkinTime || '—'} / until ${live.checkoutTime || '—'}` : null} />
                <Field label="Price" value={num(live.price, live.currency)} />
                <Field label="Guests" value={live.guestCount} />
                <Field label="Refundable" value={live.refundable == null ? null : live.refundable ? 'Yes' : 'No'} />
                {live.cancellationFee != null && <Field label="Cancellation fee" value={num(live.cancellationFee, live.currency)} />}
              </dl>
            ) : (
              <p className="text-sm text-gray-500">{live?.error || 'Nothing to show yet: there is no Nuitee booking id.'}</p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
