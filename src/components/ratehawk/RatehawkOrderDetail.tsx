'use client';

import { Hotel, Calendar, User, XCircle } from 'lucide-react';

export interface Money {
  amount: string;
  currency_code: string;
}

// ETG's /hotel/order/info/ response for one order (doc "Retrieve bookings") -
// only populated once the booking is CONFIRMED/CANCELLED on our side.
export interface RatehawkOrderInfo {
  order_id?: number;
  status?: string;
  amount_sell?: Money;
  amount_payable?: Money;
  amount_refunded?: Money;
  amount_sell_b2b2c?: Money;
  supplier_data?: { confirmation_id?: string; name?: string; order_id?: string };
  rooms_data?: Array<{
    room_name?: string;
    bedding_name?: string[];
    meal_name?: string;
    has_breakfast?: boolean;
    guest_data?: {
      adults_number?: number;
      children_number?: number;
      guests?: Array<{ first_name?: string; last_name?: string; is_child?: boolean; age?: number | null }>;
    };
  }>;
  taxes?: Array<{ name?: string; is_included?: boolean; amount_tax?: Money }>;
  cancellation_info?: {
    free_cancellation_before?: string;
    policies?: Array<{ start_at?: string | null; end_at?: string | null; penalty?: { amount?: string; currency_code?: string } }>;
  };
  payment_data?: {
    payment_type?: string;
    paid_at?: string | null;
    payment_due?: string;
    payment_pending?: string;
  };
}

// Normalized shape both the RateHawk bookings page and the generic order
// detail page map their fetched data into, so this one set of cards can
// render either "full RateHawk detail" view without duplicating the JSX.
export interface RatehawkDetailData {
  hotelId?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: Array<{ adults: number; children?: number[] }>;
  roomGuestDetails?: Array<{ roomNumber?: number; leadGuest?: { firstName?: string; lastName?: string } }>;
  roomName?: string;
  meal?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  partnerOrderId?: string;
  orderId?: number | string;
  itemId?: number | string;
  supplierBookingId?: string;
  supplier?: string;
  statusPercent?: number;
  statusCheckedAt?: string;
  cancelledAt?: string;
  errorMessage?: string;
  retryCount?: number;
  orderInfo?: RatehawkOrderInfo | null;
}

export function formatMoney(m?: Money) {
  if (!m) return '—';
  return `${m.amount} ${m.currency_code}`;
}

/**
 * Full RateHawk booking detail as a two-column card grid: stay details, room
 * guests, live ETG rooms/taxes/cancellation policy on the left; guest info,
 * supplier references, amounts/payment, and last status check on the right.
 * Shared by /ratehawk-hotels/bookings/[id] and /orders/[id] (when
 * order.source === 'ratehawk') so both show the same full detail.
 */
export default function RatehawkOrderDetail({ data }: { data: RatehawkDetailData }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Hotel className="h-5 w-5 mr-2" />
            Stay Details
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 flex items-center"><Calendar className="h-4 w-4 mr-1" />Check-in</p>
              <p className="font-medium">{data.checkIn || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 flex items-center"><Calendar className="h-4 w-4 mr-1" />Check-out</p>
              <p className="font-medium">{data.checkOut || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Room</p>
              <p className="font-medium">{data.roomName || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Meal</p>
              <p className="font-medium">{data.meal || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Guests</p>
              <p className="font-medium">
                {(data.guests || []).map((g, i) => (
                  <span key={i}>{g.adults} adult(s){g.children?.length ? `, ${g.children.length} child(ren)` : ''} </span>
                ))}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Hotel Id</p>
              <p className="font-medium">{data.hotelId || '—'}</p>
            </div>
          </div>
        </div>

        {data.roomGuestDetails && data.roomGuestDetails.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Room Guests</h2>
            <div className="space-y-2">
              {data.roomGuestDetails.map((rg, i) => (
                <div key={i} className="text-sm text-gray-700">
                  Room {rg.roomNumber}: {rg.leadGuest?.firstName} {rg.leadGuest?.lastName}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.orderInfo?.rooms_data && data.orderInfo.rooms_data.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">RateHawk Rooms</h2>
            <div className="space-y-4">
              {data.orderInfo.rooms_data.map((room, i) => (
                <div key={i} className="border border-gray-100 rounded-md p-3">
                  <p className="font-medium text-sm">{room.room_name || '—'}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {room.meal_name || 'no meal'} · {room.has_breakfast ? 'Breakfast included' : 'No breakfast'}
                    {room.bedding_name?.length ? ` · ${room.bedding_name.join(', ')}` : ''}
                  </p>
                  {room.guest_data?.guests?.length ? (
                    <p className="text-xs text-gray-600 mt-1">
                      Guests: {room.guest_data.guests.map((g) => `${g.first_name} ${g.last_name}${g.is_child ? ' (child)' : ''}`).join(', ')}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        )}

        {data.orderInfo?.taxes && data.orderInfo.taxes.length > 0 && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Taxes &amp; Fees</h2>
            <div className="space-y-1">
              {data.orderInfo.taxes.map((tax, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-600 capitalize">
                    {(tax.name || '—').replace(/_/g, ' ')} {tax.is_included ? '(included)' : '(payable separately)'}
                  </span>
                  <span className="font-medium">{formatMoney(tax.amount_tax)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.orderInfo?.cancellation_info && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Cancellation Policy</h2>
            <p className="text-sm text-gray-600 mb-2">
              Free cancellation before: {data.orderInfo.cancellation_info.free_cancellation_before
                ? new Date(data.orderInfo.cancellation_info.free_cancellation_before).toLocaleString()
                : '—'}
            </p>
            <div className="space-y-1">
              {(data.orderInfo.cancellation_info.policies || []).map((p, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {p.start_at ? `From ${new Date(p.start_at).toLocaleDateString()}` : 'Before deadline'}
                    {p.end_at ? ` to ${new Date(p.end_at).toLocaleDateString()}` : ''}
                  </span>
                  <span className="font-medium">
                    {p.penalty?.amount ?? '—'} {p.penalty?.currency_code ?? ''}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.cancelledAt && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <XCircle className="h-5 w-5 mr-2 text-red-600" />
              Cancellation
            </h2>
            <p className="text-sm text-gray-600">
              Cancelled at {new Date(data.cancelledAt).toLocaleString()}
            </p>
          </div>
        )}

        {data.errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <h2 className="text-lg font-semibold text-red-800 mb-2">Error</h2>
            <p className="text-sm text-red-700">{data.errorMessage}</p>
            {data.retryCount ? (
              <p className="text-xs text-red-500 mt-1">Retries: {data.retryCount}</p>
            ) : null}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Guest / Customer
          </h2>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="font-medium">{data.contactName || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-medium">{data.contactEmail || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="font-medium">{data.contactPhone || '—'}</p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Supplier References</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Partner Order Id</span>
              <span className="font-medium">{data.partnerOrderId || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">RateHawk Order Id</span>
              <span className="font-medium">{data.orderId || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Item Id</span>
              <span className="font-medium">{data.itemId || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Supplier Booking Id</span>
              <span className="font-medium">{data.supplierBookingId || '—'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Supplier</span>
              <span className="font-medium">{data.supplier || 'RATEHAWK'}</span>
            </div>
            {data.orderInfo?.supplier_data?.confirmation_id && (
              <div className="flex justify-between">
                <span className="text-gray-600">Hotel Confirmation Id</span>
                <span className="font-medium">{data.orderInfo.supplier_data.confirmation_id}</span>
              </div>
            )}
          </div>
        </div>

        {data.orderInfo && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">RateHawk Amounts</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Sell Amount</span>
                <span className="font-medium">{formatMoney(data.orderInfo.amount_sell)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payable</span>
                <span className="font-medium">{formatMoney(data.orderInfo.amount_payable)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Refunded</span>
                <span className="font-medium">{formatMoney(data.orderInfo.amount_refunded)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Sell (B2B2C)</span>
                <span className="font-medium">{formatMoney(data.orderInfo.amount_sell_b2b2c)}</span>
              </div>
            </div>
            {data.orderInfo.payment_data && (
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Type</span>
                  <span className="font-medium capitalize">{data.orderInfo.payment_data.payment_type || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Paid At</span>
                  <span className="font-medium">
                    {data.orderInfo.payment_data.paid_at
                      ? new Date(data.orderInfo.payment_data.paid_at).toLocaleString()
                      : 'Not yet paid'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Payment Due</span>
                  <span className="font-medium">{data.orderInfo.payment_data.payment_due || '—'}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {data.statusCheckedAt && (
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Last Status Check</h2>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{data.statusPercent ?? '—'}%</span>
            </div>
            <div className="flex justify-between text-sm mt-1">
              <span className="text-gray-600">Checked At</span>
              <span className="font-medium">{new Date(data.statusCheckedAt).toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
