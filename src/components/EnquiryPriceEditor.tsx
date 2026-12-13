'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { API_CONFIG, apiRequest } from '@/config/api';

interface Props {
  orderId: string;
  listedPerNight?: number; // price saved on the listing (sale price, else base price)
  nights: number;
  agreed?: number;
  paid?: number;
  onSaved: () => void;
}

const inr = (n: number) => `₹${Number(n).toLocaleString('en-IN')}`;

/** Admin: shows the listing's saved price, lets admin set the negotiated total (same or different). */
export default function EnquiryPriceEditor({ orderId, listedPerNight, nights, agreed, paid = 0, onSaved }: Props) {
  const listedTotal = listedPerNight ? listedPerNight * Math.max(1, nights) : undefined;
  const [value, setValue] = useState<string>(String(agreed ?? listedTotal ?? ''));
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res: any = await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.ORDERS}/admin/${orderId}/enquiry-price`, {
        method: 'PATCH',
        body: JSON.stringify({ agreed_amount: Number(value) }),
      });
      if (res?.status === 'success' || res?.success) {
        toast.success('Price updated');
        onSaved();
      } else {
        toast.error(res?.message || 'Could not update price');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update price');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="rounded-lg bg-white p-6 shadow space-y-3">
      <h2 className="text-base font-semibold text-gray-900">Price negotiation</h2>
      <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-3">
        <div>
          <p className="text-gray-500">Listed price (saved)</p>
          <p className="font-semibold text-gray-900">{listedPerNight ? `${inr(listedPerNight)} / night` : '-'}</p>
          {listedTotal && nights > 0 && <p className="text-xs text-gray-500">{nights} night{nights === 1 ? '' : 's'} = {inr(listedTotal)}</p>}
        </div>
        <div>
          <p className="text-gray-500">Current agreed price</p>
          <p className="font-semibold text-gray-900">{agreed ? inr(agreed) : 'Not set'}</p>
          {paid > 0 && <p className="text-xs text-gray-500">Received so far {inr(paid)}</p>}
        </div>
        <label className="text-xs text-gray-600">
          Final price (₹), keep or change after negotiating
          <input
            type="number"
            min={1}
            required
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        </label>
      </div>
      <button
        type="submit"
        disabled={busy}
        className="rounded-md bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black disabled:opacity-60"
      >
        Save price
      </button>
    </form>
  );
}
