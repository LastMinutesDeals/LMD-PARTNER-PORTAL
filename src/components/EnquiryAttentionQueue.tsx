'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, BellRing, CheckCircle2, Clock, Phone, RefreshCw, Store, Users, CalendarDays } from 'lucide-react';
import { API_CONFIG, apiRequest } from '@/config/api';

const RESPONSE_WINDOW_MS = 48 * 60 * 60 * 1000;
const VISIBLE = 6;

interface QueueOrder {
  _id: string;
  order_number: string;
  created_at: string;
  enquiry?: {
    status?: string;
    guests?: { adults?: number; children?: number };
    contact?: { name?: string; phone?: string };
    message?: string;
  };
  vendor_orders?: Array<{
    vendor_store_id?: { store_name?: string; mobile?: string; phone?: string } | null;
  }>;
  items?: Array<{
    product_id?: { name?: string } | null;
    booking_dates?: { check_in_date?: string; check_out_date?: string } | null;
  }>;
}

const fmtShort = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-';

function timeLeft(createdAt: string, now: number) {
  const left = new Date(createdAt).getTime() + RESPONSE_WINDOW_MS - now;
  const abs = Math.abs(left);
  const h = Math.floor(abs / 3600000);
  const m = Math.floor((abs % 3600000) / 60000);
  const label = `${h}h ${m}m`;
  if (left <= 0) return { left, tone: 'red' as const, text: `Overdue by ${label}` };
  return { left, tone: left < 12 * 3600000 ? ('red' as const) : left < 24 * 3600000 ? ('amber' as const) : ('blue' as const), text: `${label} left to respond` };
}

const TONE = {
  red: { bar: 'bg-red-600 text-white', ring: 'border-red-200', dot: 'text-red-600' },
  amber: { bar: 'bg-amber-500 text-white', ring: 'border-amber-200', dot: 'text-amber-600' },
  blue: { bar: 'bg-blue-600 text-white', ring: 'border-blue-100', dot: 'text-blue-600' },
};

/**
 * Admin priority queue: villa enquiries still waiting for the vendor to call back,
 * most urgent (closest to the 48 h expiry) first.
 */
export default function EnquiryAttentionQueue() {
  const [orders, setOrders] = useState<QueueOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      const qs = new URLSearchParams({
        order_category: 'price_enquiry',
        enquiry_status: 'received',
        sort_by: 'created_at',
        sort_order: 'asc', // oldest first = least time left
        limit: '100',
      });
      const res = (await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.ORDERS}/admin?${qs}`, { method: 'GET' })) as unknown as {
        status: string;
        data?: { orders?: QueueOrder[] };
      };
      if (res?.status === 'success') setOrders(res.data?.orders ?? []);
    } catch {
      /* keep last data; the main table below still works */
    } finally {
      setLoading(false);
      setNow(Date.now());
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, [load]);

  const overdue = orders.filter((o) => timeLeft(o.created_at, now).left <= 0).length;
  const shown = showAll ? orders : orders.slice(0, VISIBLE);

  if (loading) {
    return <div className="h-24 animate-pulse rounded-xl border border-gray-200 bg-white" />;
  }

  if (orders.length === 0) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-5 py-4">
        <CheckCircle2 className="h-5 w-5 text-green-600" />
        <p className="text-sm font-medium text-green-800">All villa enquiries have been answered. Nothing needs attention.</p>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-red-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-100 bg-red-50 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white">
            <BellRing className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Needs attention · {orders.length} villa {orders.length === 1 ? 'enquiry' : 'enquiries'} waiting
            </h2>
            <p className="text-sm text-gray-600">
              Vendors have not answered yet. Most urgent first; enquiries expire 48 hours after they were sent.
              {overdue > 0 && <span className="ml-1 font-semibold text-red-700">{overdue} overdue.</span>}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((o) => {
          const t = timeLeft(o.created_at, now);
          const tone = TONE[t.tone];
          const item = o.items?.[0];
          const vendor = o.vendor_orders?.[0]?.vendor_store_id;
          const vendorPhone = vendor?.mobile || vendor?.phone;
          const g = o.enquiry?.guests;
          const guests = (g?.adults ?? 0) + (g?.children ?? 0);
          const ci = item?.booking_dates?.check_in_date;
          const co = item?.booking_dates?.check_out_date;
          const nights = ci && co ? Math.max(1, Math.round((new Date(co).getTime() - new Date(ci).getTime()) / 86400000)) : 0;
          return (
            <article key={o._id} className={`overflow-hidden rounded-lg border bg-white ${tone.ring}`}>
              <div className={`flex items-center justify-between px-4 py-2 text-sm font-semibold ${tone.bar}`}>
                <span className="inline-flex items-center gap-1.5">
                  {t.left <= 0 ? <AlertTriangle className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                  {t.text}
                </span>
                <span className="text-xs font-medium opacity-90">{o.order_number}</span>
              </div>
              <div className="space-y-3 p-4">
                <div>
                  <h3 className="line-clamp-1 text-sm font-semibold text-gray-900">{item?.product_id?.name || 'Villa'}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-500">
                    <Store className="h-3.5 w-3.5" /> {vendor?.store_name || 'Vendor'}
                  </p>
                </div>
                <div className="space-y-1 text-sm text-gray-700">
                  <p className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span className="font-medium">{o.enquiry?.contact?.name || 'Guest'}</span>
                    <span className="text-gray-400">·</span> {guests} guest{guests === 1 ? '' : 's'}
                  </p>
                  <p className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-gray-400" />
                    {fmtShort(ci)} to {fmtShort(co)}
                    {nights > 0 && <span className="text-gray-500">· {nights} night{nights === 1 ? '' : 's'}</span>}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {vendorPhone && (
                    <a
                      href={`tel:${vendorPhone}`}
                      className="inline-flex items-center gap-1.5 rounded-md bg-gray-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-black"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call vendor
                    </a>
                  )}
                  {o.enquiry?.contact?.phone && (
                    <a
                      href={`tel:${o.enquiry.contact.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      <Phone className="h-3.5 w-3.5" /> Call guest
                    </a>
                  )}
                  <Link
                    href={`/orders/${o._id}`}
                    className={`ml-auto inline-flex items-center rounded-md px-3 py-1.5 text-xs font-semibold hover:underline ${tone.dot}`}
                  >
                    Open →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {orders.length > VISIBLE && (
        <div className="border-t border-gray-100 px-5 py-3 text-center">
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            className="text-sm font-semibold text-red-700 hover:underline"
          >
            {showAll ? 'Show fewer' : `Show all ${orders.length}`}
          </button>
        </div>
      )}
    </section>
  );
}
