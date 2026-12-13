'use client';

import { useState } from 'react';

// Hotelbeds' own POST /bookings response shape (booking.hotelbeds.bookingResponse.booking) -
// all fields optional since it's third-party data this codebase doesn't control.
interface HotelbedsPax {
  roomId?: number;
  type?: 'AD' | 'CH' | string;
  name?: string;
  surname?: string;
  age?: number;
}

interface HotelbedsCancellationPolicy {
  amount?: string | number;
  from?: string;
}

interface HotelbedsRate {
  rateClass?: string;
  net?: string | number;
  sellingRate?: string | number;
  rateComments?: string;
  paymentType?: string;
  boardCode?: string;
  boardName?: string;
  cancellationPolicies?: HotelbedsCancellationPolicy[];
  rooms?: number;
  adults?: number;
  children?: number;
}

interface HotelbedsConfirmedRoom {
  status?: string;
  id?: number;
  code?: string;
  name?: string;
  paxes?: HotelbedsPax[];
  rates?: HotelbedsRate[];
}

export interface HotelbedsBookingConfirmation {
  reference?: string;
  clientReference?: string;
  creationDate?: string;
  status?: string;
  holder?: { name?: string; surname?: string };
  hotel?: {
    name?: string;
    categoryName?: string;
    destinationName?: string;
    zoneName?: string;
    checkIn?: string;
    checkOut?: string;
    rooms?: HotelbedsConfirmedRoom[];
    totalNet?: string | number;
    currency?: string;
    supplier?: { name?: string; vatNumber?: string };
  };
  invoiceCompany?: { company?: string; registrationNumber?: string };
  totalNet?: string | number;
  pendingAmount?: string | number;
  currency?: string;
}

// Shared shape for the Hotelbeds sidecar on both the dedicated
// /hotelbeds-hotels/bookings/[id] page and the generic /orders/[id] page,
// so a Hotelbeds booking looks the same wherever it's viewed from.
export interface HotelbedsDetailData {
  hotelId?: string;
  hotelName?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: Array<{ adults: number; children?: number[] }>;
  status?: string;
  partnerOrderId?: string;
  supplierBookingId?: string;
  contact?: { name?: string; email?: string; phone?: string };
  hotelbeds?: {
    rateKey?: string;
    rateType?: string;
    checkRateResponse?: unknown;
    bookingResponse?: { booking?: HotelbedsBookingConfirmation };
    cancellationResponse?: unknown;
    // The hotel's own confirmation number(s) - arrives asynchronously after
    // booking, via GET /bookings/reconfirmations (admin "Sync reconfirmations").
    reconfirmationNumbers?: { roomId?: number; roomCode?: string; supplierConfirmationCode?: string[] }[];
    reconfirmationSyncedAt?: string;
  };
  failureReason?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}

function formatMoney(amount: string | number | undefined, currency?: string) {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '—';
  return `${n.toFixed(2)} ${currency || ''}`.trim();
}

function paxLabel(pax: HotelbedsPax) {
  const name = [pax.name, pax.surname].filter(Boolean).join(' ') || 'Guest';
  const type = pax.type === 'CH' ? `Child${pax.age != null ? `, age ${pax.age}` : ''}` : 'Adult';
  return `${name} (${type})`;
}

function BookingConfirmationCard({ confirmation }: { confirmation: HotelbedsBookingConfirmation }) {
  const holder = [confirmation.holder?.name, confirmation.holder?.surname].filter(Boolean).join(' ');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-gray-500">Supplier reference</p>
          <p className="text-base font-mono font-semibold text-gray-900">{confirmation.reference || '—'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Client reference</p>
          <p className="text-sm text-gray-900">{confirmation.clientReference || '—'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Creation date</p>
          <p className="text-sm text-gray-900">{confirmation.creationDate || '—'}</p>
        </div>
        <div>
          <p className="text-xs text-gray-500">Holder</p>
          <p className="text-sm text-gray-900">{holder || '—'}</p>
        </div>
      </div>

      {confirmation.hotel && (
        <div className="border-t border-gray-100 pt-4">
          <p className="text-sm font-semibold text-gray-900">
            {confirmation.hotel.name} {confirmation.hotel.categoryName ? `· ${confirmation.hotel.categoryName}` : ''}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {[confirmation.hotel.destinationName, confirmation.hotel.zoneName].filter(Boolean).join(' · ')}
          </p>
          <p className="text-xs text-gray-500 mt-0.5">
            {confirmation.hotel.checkIn} → {confirmation.hotel.checkOut}
          </p>
        </div>
      )}

      {(confirmation.hotel?.rooms || []).map((room, i) => (
        <div key={room.id ?? i} className="border-t border-gray-100 pt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">
              Room {room.id ?? i + 1}: {room.name || room.code || 'Room'}
            </p>
            {room.status && (
              <span className="inline-flex px-2 py-0.5 text-[11px] font-semibold rounded-full bg-green-50 text-green-700">
                {room.status}
              </span>
            )}
          </div>

          {(room.paxes || []).length > 0 && (
            <p className="text-xs text-gray-600 mt-1">{room.paxes!.map(paxLabel).join(', ')}</p>
          )}

          {(room.rates || []).map((rate, ri) => (
            <div key={ri} className="mt-3 bg-gray-50 rounded-md p-3 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="text-gray-500">Board</span>
                <span className="text-gray-900">{rate.boardName || rate.boardCode || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Rate class</span>
                <span className="text-gray-900">{rate.rateClass || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Net price</span>
                <span className="text-gray-900 font-semibold">
                  {formatMoney(rate.net ?? rate.sellingRate, confirmation.hotel?.currency)}
                </span>
              </div>
              {rate.cancellationPolicies?.map((cp, ci) => (
                <div key={ci} className="flex justify-between">
                  <span className="text-gray-500">Cancellation fee from</span>
                  <span className="text-gray-900">
                    {cp.from ? new Date(cp.from).toLocaleString() : '—'} · {formatMoney(cp.amount, confirmation.hotel?.currency)}
                  </span>
                </div>
              ))}
              {rate.rateComments && (
                <p className="text-xs text-gray-500 whitespace-pre-line pt-1 border-t border-gray-200 mt-2">
                  {rate.rateComments}
                </p>
              )}
            </div>
          ))}
        </div>
      ))}

      <div className="border-t border-gray-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Total (net)</span>
          <span className="text-gray-900 font-semibold">{formatMoney(confirmation.totalNet, confirmation.currency)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Pending amount</span>
          <span className="text-gray-900">{formatMoney(confirmation.pendingAmount, confirmation.currency)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Supplier</span>
          <span className="text-gray-900">{confirmation.hotel?.supplier?.name || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Supplier VAT</span>
          <span className="text-gray-900">{confirmation.hotel?.supplier?.vatNumber || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Invoicing company</span>
          <span className="text-gray-900">{confirmation.invoiceCompany?.company || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Registration no.</span>
          <span className="text-gray-900">{confirmation.invoiceCompany?.registrationNumber || '—'}</span>
        </div>
      </div>
    </div>
  );
}

export default function HotelbedsOrderDetail({ data }: { data: HotelbedsDetailData }) {
  const [showRawJson, setShowRawJson] = useState<Record<string, boolean>>({});
  const guestName = data.contact?.name || data.customerName || '';

  return (
    <div className="bg-white shadow rounded-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Stay</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Hotel code</dt>
            <dd className="text-gray-900">{data.hotelId || '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Check-in</dt>
            <dd className="text-gray-900">{data.checkIn || '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Check-out</dt>
            <dd className="text-gray-900">{data.checkOut || '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Guests</dt>
            <dd className="text-gray-900">
              {data.guests?.map((g, i) => `Room ${i + 1}: ${g.adults}A${g.children?.length ? `+${g.children.length}C` : ''}`).join(', ') || '—'}
            </dd>
          </div>
        </dl>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Contact</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Name</dt>
            <dd className="text-gray-900">{guestName || '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Email</dt>
            <dd className="text-gray-900">{data.contact?.email || data.customerEmail || '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Phone</dt>
            <dd className="text-gray-900">{data.contact?.phone || data.customerPhone || '—'}</dd>
          </div>
        </dl>
      </div>

      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-3">Hotelbeds</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Supplier reference</dt>
            <dd className="text-gray-900 font-mono text-xs">{data.supplierBookingId || '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Rate type</dt>
            <dd className="text-gray-900">{data.hotelbeds?.rateType || '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Rate key</dt>
            <dd className="text-gray-900 font-mono text-xs truncate max-w-[200px]" title={data.hotelbeds?.rateKey}>
              {data.hotelbeds?.rateKey ? `…${data.hotelbeds.rateKey.slice(-24)}` : '—'}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Hotel confirmation no.</dt>
            <dd className="text-gray-900 font-mono text-xs text-right">
              {data.hotelbeds?.reconfirmationNumbers && data.hotelbeds.reconfirmationNumbers.length > 0
                ? data.hotelbeds.reconfirmationNumbers
                    .map((r) => `${r.roomCode ? `${r.roomCode}: ` : ''}${(r.supplierConfirmationCode || []).join(', ')}`)
                    .join(' · ')
                : 'Not yet available (async from hotelier)'}
            </dd>
          </div>
          {data.failureReason && (
            <div className="flex justify-between">
              <dt className="text-gray-500">Failure reason</dt>
              <dd className="text-red-600">{data.failureReason}</dd>
            </div>
          )}
        </dl>
      </div>

      {data.hotelbeds?.bookingResponse?.booking && (
        <div className="md:col-span-2 border-t border-gray-100 pt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-gray-900">Booking confirmation (Hotelbeds)</h2>
            <button
              onClick={() => setShowRawJson((s) => ({ ...s, bookingResponse: !s.bookingResponse }))}
              className="text-xs text-blue-600 hover:underline"
            >
              {showRawJson.bookingResponse ? 'Hide raw JSON' : 'View raw JSON'}
            </button>
          </div>
          {showRawJson.bookingResponse ? (
            <pre className="text-xs bg-gray-50 rounded-md p-3 overflow-auto max-h-128 whitespace-pre-wrap wrap-break-word">
              {JSON.stringify(data.hotelbeds.bookingResponse, null, 2)}
            </pre>
          ) : (
            <BookingConfirmationCard confirmation={data.hotelbeds.bookingResponse.booking} />
          )}
        </div>
      )}

      {(['checkRateResponse', 'cancellationResponse'] as const).map((key) => {
        const value = data.hotelbeds?.[key];
        if (!value) return null;
        const label = key === 'checkRateResponse' ? 'Raw supplier response — CheckRate' : 'Raw supplier response — Cancellation';
        return (
          <div key={key} className="md:col-span-2 border-t border-gray-100 pt-6">
            <h2 className="text-sm font-semibold text-gray-900 mb-3">{label}</h2>
            <pre className="text-xs bg-gray-50 rounded-md p-3 overflow-auto max-h-128 whitespace-pre-wrap wrap-break-word">
              {JSON.stringify(value, null, 2)}
            </pre>
          </div>
        );
      })}
    </div>
  );
}
