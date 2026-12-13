'use client';

import { BedDouble, CalendarDays, CreditCard, ExternalLink, FileText, ShieldCheck, Users } from 'lucide-react';
import { Badge, Card, Field } from '@/components/nuitee/NuiteeBookingDetail';
import { FxPortBooking, FxPortPayment, guestName, money, when } from './fxport';

export interface FxPortLive {
  status?: string | null;
  bookingId?: string | null;
  hotelName?: string | null;
  checkinDate?: string | null;
  checkoutDate?: string | null;
  totalPrice?: number | null;
  netPrice?: number | null;
  agencyCommission?: number | null;
  currency?: string | null;
  providerName?: string | null;
  voucherUrlNoPrice?: string | null;
  updatedAt?: string | null;
  error?: string | null;
}

export interface FxPortDetailData extends FxPortBooking {
  payment?: FxPortPayment | null;
  live?: FxPortLive | null;
}

// FX-Port's own booking record, reduced to the few fields the page shows.
export function toLive(snapshot: Record<string, any> | null | undefined, error?: string | null): FxPortLive {
  if (!snapshot) return { error: error || undefined };
  return {
    status: snapshot.status || null,
    bookingId: snapshot.bookingId || null,
    hotelName: snapshot.hotelName || null,
    checkinDate: snapshot.checkinDate || null,
    checkoutDate: snapshot.checkoutDate || null,
    totalPrice: snapshot.totalPrice ?? null,
    netPrice: snapshot.netPrice ?? null,
    agencyCommission: snapshot.agencyCommission ?? null,
    currency: snapshot.currency || null,
    providerName: snapshot.providerName || null,
    voucherUrlNoPrice: snapshot.voucherUrlNoPrice || null,
    updatedAt: snapshot.updatedAt || null,
  };
}

const nightsBetween =(a?: string | null, b?: string | null) => {
  if (!a || !b) return null;
  const n = Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
  return Number.isFinite(n) && n > 0 ? n : null;
};

const prettyDate = (value?: string | null) =>
  value ? new Date(value).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) : '—';

const guestLabel = (g?: { first_name?: string; last_name?: string; firstName?: string; lastName?: string }) =>
  `${g?.first_name || g?.firstName || ''} ${g?.last_name || g?.lastName || ''}`.trim() || '—';

const tone = (s?: string | null) =>
  s === 'confirmed' ? 'green' : s === 'failed' ? 'red' : s === 'pending' ? 'blue' : s ? 'gray' : 'gray';

export default function FxPortBookingDetail({ data }: { data: FxPortDetailData }) {
  const nights = nightsBetween(data.checkIn, data.checkOut);
  const stay = data.stay;
  const fx = data.fxport || {};
  const rooms = data.roomGuestDetails || [];
  const refund = data.cancellation?.refund;
  const cancelled = Boolean(data.cancellation?.cancelledAt);
  const pay = data.payment;
  const live = data.live;
  const priceAccepted = fx.priceAcceptedPaise != null;

  return (
    <div className="space-y-6 text-black">
      {data.failureReason && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
          <span className="font-semibold">Booking problem:</span> {data.failureReason}
        </div>
      )}

      <Card title="Stay" icon={<BedDouble className="h-4 w-4 text-sky-600" />}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-lg bg-sky-50/60 border border-sky-100 p-4">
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
          <Field label="Bedding" value={stay?.beddingType} />
          <Field label="Meal" value={stay?.meal} />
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
          <Field label="FX-Port hotel id" value={data.hotelId} mono copy={data.hotelId} />
        </dl>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Guests and contact" icon={<Users className="h-4 w-4 text-blue-600" />}>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mb-4">
            <Field label="Contact name" value={guestName(data)} />
            <Field label="Email" value={data.contact?.email || data.customer?.email} copy={data.contact?.email || data.customer?.email} />
            <Field label="Phone" value={data.contact?.phone || data.customer?.phone} copy={data.contact?.phone || data.customer?.phone} />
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
                    {!room.adults?.length && !room.children?.length && room.leadGuest && <li className="px-3 py-2">{guestLabel(room.leadGuest)}</li>}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No guest names saved yet.</p>
          )}
        </Card>

        <Card title="Supplier (FX-Port)" icon={<ShieldCheck className="h-4 w-4 text-green-600" />}>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <Field label="LMD order" value={data.orderNumber} mono copy={data.orderNumber} />
            <Field label="FX-Port booking id" value={data.partnerOrderId} mono copy={data.partnerOrderId} />
            <div>
              <dt className="text-xs text-gray-500">FX-Port status</dt>
              <dd className="mt-0.5">
                {fx.supplierStatus ? <Badge tone={tone(fx.supplierStatus)}>{fx.supplierStatus}</Badge> : <span className="text-sm">—</span>}
              </dd>
            </div>
            <Field label="Supplier order id" value={data.orderId != null ? String(data.orderId) : null} mono />
            <Field label="book_hotel sent" value={fx.bookSubmitted ? 'Yes' : 'No'} />
            <Field label="Last status check" value={when(data.statusCheckedAt)} />
            <Field label="Offer expires" value={when(data.bookingFormExpiresAt)} />
            <Field label="Booking sent at" value={when(data.bookRequestedAt)} />
          </dl>
          {fx.voucherUrlNoPrice && (
            <a
              href={fx.voucherUrlNoPrice}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              <FileText className="h-4 w-4" />
              Traveler voucher (no price)
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Pricing" icon={<CreditCard className="h-4 w-4 text-purple-600" />}>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
            <Field label="FX-Port total price" value={money(fx.supplierAmount ?? stay?.totalPrice, fx.currency || stay?.agencyCurrency)} />
            <Field label="Debited from agency balance" value={money(fx.supplierNetAmount, fx.currency)} />
            <Field label="Agency commission" value={money(stay?.agencyCommission, stay?.agencyCurrency || fx.currency)} />
            <Field label="Supplier price" value={money(stay?.originalPrice, stay?.supplierCurrency)} />
            <Field label="Price charged to customer (INR)" value={money(data.converted_amount, 'INR')} />
            <Field label="Price changed at pre-book" value={data.prebook?.priceChanged ? (priceAccepted ? 'Yes, customer accepted' : 'Yes, not yet accepted') : 'No'} />
          </dl>
          {(stay?.taxes || []).length > 0 && (
            <div className="mt-4 text-sm">
              <p className="text-xs font-semibold text-gray-600 mb-1">Taxes and fees</p>
              <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                {stay!.taxes!.map((t, i) => (
                  <li key={i} className="px-3 py-1.5 flex justify-between gap-3">
                    <span>
                      {t.name} <span className="text-xs text-gray-400">{t.included ? '(included)' : '(pay at hotel)'}</span>
                    </span>
                    <span>{money(t.amount, t.currency)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>

        <Card title="Customer payment (Cashfree)" icon={<CreditCard className="h-4 w-4 text-indigo-600" />}>
          {pay ? (
            <>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-xs text-gray-500">Payment status</dt>
                  <dd className="mt-0.5">
                    <Badge tone={['captured', 'paid'].includes(String(pay.status)) ? 'green' : String(pay.status).includes('refund') ? 'amber' : 'gray'}>{pay.status || '—'}</Badge>
                  </dd>
                </div>
                <Field label="Amount" value={money(pay.amount, 'INR')} />
                <Field label="Refunded so far" value={money(pay.refundedAmount, 'INR')} />
                <Field label="Captured at" value={when(pay.capturedAt)} />
                <Field label="Cashfree order" value={pay.cashfreeOrderId} mono copy={pay.cashfreeOrderId} />
                <Field label="Cashfree reference" value={pay.cashfreeReferenceId} mono copy={pay.cashfreeReferenceId} />
              </dl>
              {(pay.refunds || []).length > 0 && (
                <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-200 text-sm">
                  {pay.refunds!.map((r, i) => (
                    <li key={i} className="px-3 py-2 flex justify-between gap-3">
                      <span className="font-mono text-xs">{r.id || 'refund'}</span>
                      <span>
                        {money(r.amount, 'INR')} · <span className="text-gray-500">{r.status || '—'}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="text-sm text-gray-500">The customer has not paid yet.</p>
          )}
        </Card>
      </div>

      <Card title="Cancellation and refund" icon={<CalendarDays className="h-4 w-4 text-red-600" />}>
        <p className="mb-4 text-sm text-gray-700">
          {stay?.freeCancellationBefore ? (
            <>Free cancellation until <span className="font-medium">{stay.freeCancellationBefore} (UTC)</span>.</>
          ) : stay ? (
            'Non-refundable rate.'
          ) : (
            'No policy stored.'
          )}
        </p>
        {(stay?.policies || []).length > 0 && (
          <ul className="mb-4 divide-y divide-gray-100 rounded-lg border border-gray-200 text-sm">
            {stay!.policies!.map((p, i) => (
              <li key={i} className="px-3 py-2 font-mono text-xs">{JSON.stringify(p)}</li>
            ))}
          </ul>
        )}
        {cancelled ? (
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4 rounded-lg bg-gray-50 border border-gray-200 p-4">
            <Field label="Cancelled at" value={when(data.cancellation?.cancelledAt)} />
            <Field label="Cancellation type" value={refund?.cancellationType || refund?.type} />
            <Field label="Refund kind (LMD)" value={fx.refundKind} />
            <Field label="Credited to agency" value={money(refund?.agencyAmount, refund?.currency)} />
            <Field label="Traveler refund (FX-Port)" value={money(refund?.travelerAmount, refund?.currency)} />
            <Field label="Customer refund (INR)" value={money(fx.customerRefundAmount, 'INR')} />
            <div>
              <dt className="text-xs text-gray-500">Customer refund</dt>
              <dd className="mt-0.5">{fx.customerRefundComplete ? <Badge tone="green">Completed</Badge> : <Badge tone="amber">Not completed</Badge>}</dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-gray-500">This booking has not been cancelled.</p>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Timeline">
          <ol className="relative border-l border-gray-200 ml-2 space-y-4 text-sm">
            {[
              { label: 'Booking reserved (pre-book)', at: data.createdAt },
              { label: 'book_hotel sent', at: data.bookRequestedAt },
              { label: 'Confirmed by FX-Port', at: data.confirmedAt },
              { label: 'Cancelled', at: data.cancellation?.cancelledAt },
              { label: 'Last updated', at: data.updatedAt },
            ]
              .filter((e) => e.at)
              .map((e) => (
                <li key={e.label} className="ml-4">
                  <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-sky-400 border-2 border-white" />
                  <p className="font-medium text-gray-900">{e.label}</p>
                  <p className="text-xs text-gray-500">{when(e.at)}</p>
                </li>
              ))}
          </ol>
        </Card>

        {live !== undefined && (
          <Card title="Right now at FX-Port" icon={<ShieldCheck className="h-4 w-4 text-green-600" />}>
            {live && !live.error ? (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
                <div>
                  <dt className="text-xs text-gray-500">Status at FX-Port</dt>
                  <dd className="mt-0.5">{live.status ? <Badge tone={tone(String(live.status).toLowerCase())}>{live.status}</Badge> : <span className="text-sm">—</span>}</dd>
                </div>
                <Field label="Booking id" value={live.bookingId} mono />
                <Field label="Hotel" value={live.hotelName} />
                <Field label="Dates" value={live.checkinDate && live.checkoutDate ? `${live.checkinDate} → ${live.checkoutDate}` : null} />
                <Field label="Total price" value={money(live.totalPrice, live.currency)} />
                <Field label="Net price (debited)" value={money(live.netPrice, live.currency)} />
                <Field label="Agency commission" value={money(live.agencyCommission, live.currency)} />
                <Field label="Hotel supplier" value={live.providerName} />
                <Field label="Updated" value={when(live.updatedAt)} />
              </dl>
            ) : (
              <p className="text-sm text-gray-500">{live?.error || 'Nothing to show yet: there is no FX-Port booking id.'}</p>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
