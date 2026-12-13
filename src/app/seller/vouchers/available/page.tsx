'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { RequirePermission } from '@/components/ProtectedRoute';
import { PERMISSIONS } from '@/config/permissions';
import { posService } from '@/services/voucherService';
import type { Voucher } from '@/types/voucher';
import { Calendar, RefreshCw, Sparkles, Ticket } from 'lucide-react';

export default function SellerAvailableVouchersPage() {
  const [storeId, setStoreId] = useState('');
  const [loading, setLoading] = useState(true);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);

  useEffect(() => {
    const initializeStoreId = async () => {
      // Try to get store ID from localStorage first
      let storeIdValue = localStorage.getItem('seller_store_id');
      
      console.log('Initial store ID from localStorage:', storeIdValue);
      
      // If not found, try to get from vendor profile
      if (!storeIdValue) {
        try {
          const token = localStorage.getItem('admin_token') || localStorage.getItem('seller_token');
          console.log('Token found:', !!token);
          
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/vendor/profile`,
            {
              headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json',
              },
            }
          );
          
          console.log('Vendor profile response status:', response.status);
          
          if (response.ok) {
            const data = await response.json();
            console.log('Vendor profile data:', data);
            
            if (data.success && data.data) {
              // Try to get store ID from vendor profile
              const vendor = data.data;
              if (vendor.store_id) {
                storeIdValue = vendor.store_id;
              } else if (vendor.vendor_id) {
                storeIdValue = vendor.vendor_id;
              } else if (vendor._id) {
                storeIdValue = vendor._id;
              } else if (vendor.stores && Array.isArray(vendor.stores) && vendor.stores.length > 0) {
                // If vendor has stores array, use the first one
                storeIdValue = vendor.stores[0]._id || vendor.stores[0].id || vendor.stores[0].vendor_id;
              }
              
              console.log('Extracted store ID from vendor profile:', storeIdValue);
              
              if (storeIdValue) {
                // Store it for future use
                localStorage.setItem('seller_store_id', storeIdValue);
              }
            }
          } else {
            const errorData = await response.json().catch(() => ({}));
            console.error('Vendor profile fetch failed:', response.status, errorData);
          }
        } catch (error) {
          console.error('Error fetching vendor profile:', error);
        }
      }
      
      if (storeIdValue) {
        console.log('Setting store ID:', storeIdValue);
        setStoreId(storeIdValue);
      } else {
        console.error('Store ID not found after all attempts');
        toast.error('Store ID not found. Please ensure you are logged in as a seller.');
        setLoading(false);
      }
    };

    initializeStoreId();
  }, []);

  useEffect(() => {
    if (!storeId) {
      setLoading(false);
      return;
    }
    loadVouchers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  const loadVouchers = async () => {
    if (!storeId) {
      console.log('loadVouchers called but storeId is empty');
      return;
    }
    
    console.log('Loading vouchers for store ID:', storeId);
    
    try {
      setLoading(true);
      const response = await posService.getAvailableVouchers(storeId, 1, 50, 'BOTH');
      console.log('API response:', response);
      
      // Backend returns: { success: true, vouchers: [...], pagination: {...} }
      // Handle different response structures
      let vouchersData: Voucher[] = [];
      
      if (response.success) {
        // Check for vouchers at root level first (backend returns vouchers directly)
        if ((response as any).vouchers && Array.isArray((response as any).vouchers)) {
          vouchersData = (response as any).vouchers;
        } 
        // Check nested under data
        else if ((response as any).data) {
          vouchersData = (response.data as any).vouchers || [];
        }
        // Check if response itself is an array
        else if (Array.isArray(response)) {
          vouchersData = response;
        }
      } 
      // Handle case where success is false but vouchers might be present
      else if ((response as any).vouchers && Array.isArray((response as any).vouchers)) {
        vouchersData = (response as any).vouchers;
      } 
      // Handle case where response is directly an array
      else if (Array.isArray(response)) {
        vouchersData = response;
      }
      
      setVouchers(vouchersData);
      
      if (vouchersData.length === 0) {
        if (!response.success) {
          toast.error((response as any).message || 'No vouchers available');
        }
      }
    } catch (error: any) {
      console.error('Error loading available vouchers', error);
      const errorMessage = error.message || error.data?.message || 'Failed to load vouchers';
      toast.error(errorMessage);
      setVouchers([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <RequirePermission permission={PERMISSIONS.VOUCHERS_REDEEM}>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Available Vouchers</h1>
            <p className="mt-1 text-sm text-gray-600">
              Active vouchers that can be redeemed at your store or online channel.
            </p>
          </div>
          <Button variant="outline" className="border-gray-300" onClick={loadVouchers}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center rounded border border-dashed border-gray-200 bg-white">
            <RefreshCw className="h-5 w-5 animate-spin text-gray-400" />
          </div>
        ) : vouchers.length === 0 ? (
          <Card className="border border-gray-200 bg-white p-8 text-center shadow-sm">
            <Ticket className="mx-auto h-10 w-10 text-gray-300" />
            <h3 className="mt-3 text-sm font-semibold text-gray-900">
              No active vouchers available
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Check back later for new campaigns or contact support for assistance.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {vouchers.map((voucher) => (
              <Card
                key={voucher._id}
                className="flex h-full flex-col justify-between border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200">
                      {voucher.status}
                    </Badge>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
                      {voucher.voucherType.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {voucher.name}
                    </h3>
                    {voucher.description && (
                      <p className="mt-1 text-sm text-gray-600">{voucher.description}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm text-gray-600">
                    <div>
                      <p className="font-medium text-gray-500">Voucher Code</p>
                      <p className="mt-1 font-mono text-gray-900">{voucher.codeReference}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-500">Channel</p>
                      <p className="mt-1 text-gray-900">{voucher.redemptionChannel}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-500">Valid From</p>
                      <p className="mt-1 flex items-center gap-1 text-gray-900">
                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                        {new Date(voucher.validity.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-500">Valid Until</p>
                      <p className="mt-1 flex items-center gap-1 text-gray-900">
                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                        {new Date(voucher.validity.endDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    Usage:{' '}
                    <span className="font-medium text-gray-900">
                      {voucher.usageStats.totalUsed} /
                      {voucher.usageLimits.isUnlimited
                        ? 'Unlimited'
                        : ` ${voucher.usageLimits.totalLimit}`}
                    </span>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      try {
                        if (voucher.codeReference) {
                          localStorage.setItem('prefill_voucher_code', voucher.codeReference);
                        }
                      } catch {}
                      window.location.href = '/seller/vouchers';
                    }}
                  >
                    <Sparkles className="mr-2 h-4 w-4" />
                    Validate
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </RequirePermission>
  );
}


