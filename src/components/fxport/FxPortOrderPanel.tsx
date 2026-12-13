'use client';

import { useEffect, useState } from 'react';
import { API_CONFIG, apiRequest } from '@/config/api';
import FxPortBookingDetail, { FxPortDetailData, toLive } from './FxPortBookingDetail';

// Order page: loads the FX-Port booking behind an order and shows the same detail as the FX-Port booking page.
export default function FxPortOrderPanel({ bookingId }: { bookingId: string }) {
  const [data, setData] = useState<FxPortDetailData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = (await apiRequest(API_CONFIG.ENDPOINTS.FXPORT.BOOKING_DETAIL(bookingId), { method: 'GET' })) as unknown as {
          success: boolean;
          data: FxPortDetailData & { supplierSnapshot?: Record<string, any> | null; supplierError?: string | null };
        };
        if (cancelled) return;
        if (!res.success) throw new Error('not found');
        setData({ ...res.data, live: toLive(res.data.supplierSnapshot, res.data.supplierError) });
      } catch {
        if (!cancelled) setError('FX-Port booking details could not be loaded.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!data) return <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600" /></div>;
  return <FxPortBookingDetail data={data} />;
}
