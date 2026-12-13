'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { RequirePermission } from '@/components/ProtectedRoute';
import { PERMISSIONS } from '@/config/permissions';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { posService } from '@/services/voucherService';
import type { VoucherSettlement } from '@/types/voucher';
import { Calendar, DollarSign, Loader2, RefreshCw } from 'lucide-react';

export default function SellerVoucherSettlementsPage() {
  const [storeId, setStoreId] = useState('');
  const [loading, setLoading] = useState(true);
  const [settlements, setSettlements] = useState<VoucherSettlement[]>([]);
  const [filters, setFilters] = useState({
    status: 'ALL',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    const stored = localStorage.getItem('seller_store_id');
    if (stored) {
      setStoreId(stored);
    } else {
      toast.error('Store context not found');
    }
  }, []);

  useEffect(() => {
    if (!storeId) return;
    loadSettlements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  const loadSettlements = async () => {
    if (!storeId) return;
    try {
      setLoading(true);
      const response = await posService.getSettlements(storeId, {
        status: filters.status === 'ALL' ? undefined : filters.status,
        startDate: filters.startDate,
        endDate: filters.endDate,
        page: 1,
        limit: 50,
      });
      if (response.success && response.data) {
        setSettlements(response.data.settlements ?? []);
      }
    } catch (error) {
      console.error('Error loading settlements', error);
      toast.error('Failed to load settlements');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RequirePermission permission={PERMISSIONS.VOUCHERS_REDEEM}>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">
              Settlement Overview
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Track pending and completed settlements for voucher redemptions.
            </p>
          </div>
          <Button variant="outline" className="border-gray-300" onClick={loadSettlements}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        <Card className="space-y-4 border border-gray-200 bg-white p-4 shadow-sm">
          <div className="grid gap-4 md:grid-cols-4">
            <select
              value={filters.status}
              onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
              className="rounded border border-gray-200 px-3 py-2 text-sm"
            >
              <option value="ALL">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="CALCULATED">Calculated</option>
              <option value="APPROVED">Approved</option>
              <option value="PAID">Paid</option>
            </select>
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters((prev) => ({ ...prev, startDate: e.target.value }))}
            />
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters((prev) => ({ ...prev, endDate: e.target.value }))}
            />
            <Button onClick={loadSettlements}>Apply</Button>
          </div>
        </Card>

        {loading ? (
          <div className="flex h-48 items-center justify-center rounded border border-dashed border-gray-200 bg-white">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : settlements.length === 0 ? (
          <Card className="border border-gray-200 bg-white p-8 text-center shadow-sm">
            <DollarSign className="mx-auto h-10 w-10 text-gray-300" />
            <h3 className="mt-3 text-sm font-semibold text-gray-900">
              No settlements found
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              No settlements available for the selected filters.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {settlements.map((settlement) => (
              <Card
                key={settlement._id}
                className="flex h-full flex-col justify-between border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-gray-500">
                      Settlement
                    </span>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-600">
                      {settlement.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {settlement.settlementId}
                  </h3>
                  <div className="grid gap-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2 text-gray-900">
                      <DollarSign className="h-4 w-4 text-emerald-500" />
                      {formatCurrency(settlement.adminContribution)}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-gray-400" />
                      {settlement.period?.startDate
                        ? new Date(settlement.period.startDate).toLocaleDateString()
                        : '—'}{' '}
                      –{' '}
                      {settlement.period?.endDate
                        ? new Date(settlement.period.endDate).toLocaleDateString()
                        : '—'}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Total Discount</p>
                      <p className="font-medium text-gray-900">
                        {formatCurrency(settlement.totalDiscountGiven)}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 text-xs text-gray-500">
                  Updated{' '}
                  {settlement.updatedAt
                    ? new Date(settlement.updatedAt).toLocaleString()
                    : 'recently'}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </RequirePermission>
  );
}

function formatCurrency(value?: number) {
  if (!value) return '₹0';
  return `₹${value.toLocaleString('en-IN')}`;
}

