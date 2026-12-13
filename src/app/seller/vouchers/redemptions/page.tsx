'use client';

import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RequirePermission } from '@/components/ProtectedRoute';
import { PERMISSIONS } from '@/config/permissions';
import { posService } from '@/services/voucherService';
import type { VoucherRedemption } from '@/types/voucher';
import { Calendar, Download, Loader2, RefreshCw, Search } from 'lucide-react';

const channelOptions = [
  { label: 'All Channels', value: 'ALL' },
  { label: 'POS', value: 'POS' },
  { label: 'ONLINE', value: 'ONLINE' },
];

export default function SellerVoucherRedemptionsPage() {
  const [storeId, setStoreId] = useState('');
  const [loading, setLoading] = useState(true);
  const [redemptions, setRedemptions] = useState<VoucherRedemption[]>([]);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    channel: 'ALL',
    voucherCode: '',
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
    loadRedemptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  const filteredRedemptions = useMemo(() => {
    return redemptions.filter((item) => {
      const matchChannel =
        filters.channel === 'ALL' || item.redemptionChannel === filters.channel;
      const matchStart =
        !filters.startDate ||
        (item.redeemedAt &&
          new Date(item.redeemedAt) >= new Date(filters.startDate));
      const matchEnd =
        !filters.endDate ||
        (item.redeemedAt &&
          new Date(item.redeemedAt) <= new Date(filters.endDate + 'T23:59:59'));
      const matchCode =
        !filters.voucherCode ||
        item.voucherCode
          ?.toLowerCase()
          .includes(filters.voucherCode.toLowerCase());
      return matchChannel && matchStart && matchEnd && matchCode;
    });
  }, [filters, redemptions]);

  const summary = useMemo(() => {
    const totalRedemptions = filteredRedemptions.length;
    const totalDiscount = filteredRedemptions.reduce(
      (acc, item) => acc + (item.discountApplied ?? 0),
      0
    );
    const totalInvoice = filteredRedemptions.reduce(
      (acc, item) => acc + (item.invoiceAmount ?? 0),
      0
    );
    return {
      totalRedemptions,
      totalDiscount,
      totalInvoice,
    };
  }, [filteredRedemptions]);

  const loadRedemptions = async () => {
    if (!storeId) return;
    try {
      setLoading(true);
      const response = await posService.getRedemptions(storeId, {
        page: 1,
        limit: 100,
      });
      if (response.success && (response as any).redemptions) {
        // Backend returns { success, redemptions, pagination }
        setRedemptions((response as any).redemptions);
      }
    } catch (error) {
      console.error('Error loading redemptions', error);
      toast.error('Failed to load redemptions');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    toast('Export functionality coming soon!', { icon: '📁' });
  };

  return (
    <RequirePermission permission={PERMISSIONS.VOUCHERS_REDEEM}>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Voucher Redemptions</h1>
            <p className="mt-1 text-sm text-gray-600">
              Track voucher usage in your store across POS and online channels.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="border-gray-300" onClick={loadRedemptions}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button variant="outline" className="border-gray-300" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <SummaryCard label="Total Redemptions" value={summary.totalRedemptions} />
          <SummaryCard label="Total Discount" value={`₹${summary.totalDiscount.toLocaleString('en-IN')}`} />
          <SummaryCard label="Invoice Value" value={`₹${summary.totalInvoice.toLocaleString('en-IN')}`} />
        </div>

        <Card className="space-y-4 border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-2 sm:flex-row">
              <div className="flex flex-1 items-center gap-2 rounded border border-gray-200 bg-white px-3">
                <Search className="h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Filter by voucher code"
                  value={filters.voucherCode}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, voucherCode: e.target.value }))
                  }
                  className="border-0 focus-visible:ring-0"
                />
              </div>
              <Select
                value={filters.channel}
                onValueChange={(value) =>
                  setFilters((prev) => ({ ...prev, channel: value }))
                }
              >
                <SelectTrigger className="sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {channelOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, startDate: e.target.value }))
                }
              />
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, endDate: e.target.value }))
                }
              />
            </div>
          </div>
        </Card>

        <Card className="border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Voucher
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Channel
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                    Staff
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Invoice
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Discount
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Final Amount
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500">
                    Redeemed At
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-500">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin text-gray-400" />
                    </td>
                  </tr>
                ) : filteredRedemptions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-sm text-gray-500">
                      No redemptions found for the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredRedemptions.map((item) => (
                    <tr key={item._id}>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">
                        {item.voucherCode}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {item.redemptionChannel}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {typeof item.storeStaff === 'string'
                          ? item.storeStaff
                          : (item as any).storeStaff?.name ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600">
                        ₹{item.invoiceAmount?.toLocaleString('en-IN') ?? '0'}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600">
                        ₹{item.discountApplied?.toLocaleString('en-IN') ?? '0'}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600">
                        ₹{item.finalAmountAfterDiscount?.toLocaleString('en-IN') ?? '0'}
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600">
                        {item.redeemedAt
                          ? new Date(item.redeemedAt).toLocaleString()
                          : '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </RequirePermission>
  );
}

function SummaryCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card className="border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-2 text-sm font-medium text-gray-500">
        <Calendar className="h-4 w-4 text-gray-400" />
        {label}
      </div>
      <div className="mt-2 text-xl font-semibold text-gray-900">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
    </Card>
  );
}

