'use client';

import { useState, useEffect } from 'react';
import { posService } from '@/services/voucherService';
import { voucherService } from '@/services/voucherService';
import type { ValidateVoucherInput, RedeemVoucherInput } from '@/types/voucher';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import toast from 'react-hot-toast';
import { Check, X, Scan, AlertCircle, Ticket, Search } from 'lucide-react';
import { RequirePermission } from '@/components/ProtectedRoute';
import { PERMISSIONS } from '@/config/permissions';

export default function SellerVoucherPOSPage() {
  const [voucherCode, setVoucherCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [invoiceAmount, setInvoiceAmount] = useState<number>(0);
  const [step, setStep] = useState<'input' | 'validated' | 'redeemed'>('input');

  // Get store ID from localStorage or context
  const [storeId, setStoreId] = useState<string>('');
  const [staffId, setStaffId] = useState<string>('');
  const [customerId, setCustomerId] = useState<string>('');
  const [showContextEditor, setShowContextEditor] = useState<boolean>(false);
  const [voucherDetails, setVoucherDetails] = useState<any>(null);

  useEffect(() => {
    // TODO: Get from auth context or localStorage
    const store = localStorage.getItem('seller_store_id');
    const staff = localStorage.getItem('seller_staff_id');
    if (store) setStoreId(store);
    if (staff) setStaffId(staff);

    // prefill from available page
    const prefill = localStorage.getItem('prefill_voucher_code');
    if (prefill) {
      setVoucherCode(prefill.toUpperCase());
      // do not auto-validate; leave for user to enter invoice
      localStorage.removeItem('prefill_voucher_code');
    }

    // Fallback: if storeId is missing, try to fetch vendor profile and extract it
    const ensureStoreId = async () => {
      try {
        const currentStore = localStorage.getItem('seller_store_id');
        if (currentStore) return;
        const token = localStorage.getItem('admin_token') || localStorage.getItem('seller_token');
        if (!token) return;
        const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';
        const resp = await fetch(`${baseUrl}/lmd/api/v1/retail/vendor/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (!resp.ok) return;
        const data = await resp.json().catch(() => null);
        const vendor = data?.data;
        let derivedStoreId: string | undefined;
        if (vendor) {
          derivedStoreId =
            vendor.store_id ||
            vendor.vendor_id ||
            vendor._id ||
            (Array.isArray(vendor.stores) && vendor.stores.length > 0
              ? vendor.stores[0]?._id || vendor.stores[0]?.id || vendor.stores[0]?.vendor_id
              : undefined);
        }
        if (derivedStoreId) {
          localStorage.setItem('seller_store_id', derivedStoreId);
          setStoreId(derivedStoreId);
        }
      } catch {
        // silent fallback
      }
    };
    ensureStoreId().finally(() => {
      const sId = localStorage.getItem('seller_store_id') || '';
      const stId = localStorage.getItem('seller_staff_id') || '';
      if (!sId || !stId) {
        setShowContextEditor(true);
      }
    });
  }, []);

  const handleValidate = async () => {
    console.log('Validate clicked', { voucherCode, invoiceAmount, storeId, staffId });
    if (!voucherCode.trim()) {
      toast.error('Please enter a voucher code');
      return;
    }

    if (!invoiceAmount || invoiceAmount <= 0) {
      toast.error('Please enter a valid invoice amount');
      return;
    }

    if (!storeId) {
      toast.error('Store ID not found. Please login again.');
      return;
    }

    try {
      setLoading(true);

      const input: ValidateVoucherInput = {
        voucherCode: voucherCode.trim().toUpperCase(),
        storeId,
        staffId,
        cart: {
          subtotal: invoiceAmount,
          items: [],
        },
      };

      const response = await posService.validateVoucher(input);
      // Handle both shapes: { success, data: {...} } and { success, ...fields }
      const resData = (response as any)?.data ?? (response as any);
      if (response.success && resData?.valid) {
        setValidationResult(resData);
        setStep('validated');
        toast.success(`Valid Voucher! Discount: ₹${resData.discount?.discountAmount || 0}`);

        // Extract customer ID from validation response (backend now provides ownerId/owner)
        console.log('[DEBUG] Validation response:', { ownerId: resData?.ownerId, owner: resData?.owner });
        const ownerIdFromValidate = resData?.ownerId || resData?.owner?._id;
        if (ownerIdFromValidate) {
          console.log('[DEBUG] Setting customer ID from validate response:', ownerIdFromValidate);
          setCustomerId(String(ownerIdFromValidate));
        } else {
          console.log('[DEBUG] No ownerId in validate response, trying admin API...');
        }

        // Also fetch full voucher details for display (includes owner info from admin API)
        try {
          const code = voucherCode.trim().toUpperCase();
          const detailsByCode = await voucherService.getVoucherByCode(code);
          const voucherByCode = (detailsByCode as any)?.data?.voucher || (detailsByCode as any)?.voucher || null;
          console.log('[DEBUG] Admin API voucher details:', {
            hasVoucher: !!voucherByCode,
            ownerId: voucherByCode?.ownerId,
            owner: voucherByCode?.owner
          });
          if (voucherByCode) {
            setVoucherDetails(voucherByCode);
            // Use ownerId from admin API if not already set from validate response
            const ownerIdFromAdmin = voucherByCode?.ownerId || voucherByCode?.owner?._id;
            if (!ownerIdFromValidate && ownerIdFromAdmin) {
              console.log('[DEBUG] Setting customer ID from admin API:', ownerIdFromAdmin);
              setCustomerId(String(ownerIdFromAdmin));
            } else if (!ownerIdFromValidate && !ownerIdFromAdmin) {
              console.warn('[DEBUG] Customer ID could not be derived - voucher may not be assigned to any user wallet');
              toast('Voucher is valid but no customer found. Please enter Customer ID manually.', {
                icon: 'ℹ️',
                duration: 4000
              });
            }
          }
        } catch (err) {
          console.error('[DEBUG] Could not fetch voucher details:', err);
        }

        return resData;
      } else {
        toast.error((response as any)?.message || resData?.message || resData?.error || 'Voucher validation failed');
        setValidationResult(null);
        return null;
      }
    } catch (error: any) {
      console.error('Validation error:', error);
      toast.error(error.message || 'Failed to validate voucher');
      setValidationResult(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleValidateAndRedeem = async () => {
    const validated = await handleValidate();
    if (validated) {
      await handleRedeem(validated);
    }
  };

  const handleRedeem = async (validatedData?: any) => {
    console.log('Redeem clicked', { voucherCode, invoiceAmount, storeId, staffId, validatedDataPresent: !!validatedData });
    const dataToUse = validatedData || validationResult;
    if (!dataToUse || !storeId) {
      toast.error('Missing required information');
      return;
    }

    try {
      setLoading(true);

      const discountAmount = dataToUse.discount?.discountAmount || 0;
      const finalAmount = Math.max(0, invoiceAmount - discountAmount);

      const input: RedeemVoucherInput = {
        voucherCode: voucherCode.trim().toUpperCase(),
        storeId,
        staffId,
        customerId: customerId || undefined,
        invoiceAmount,
        items: [],
      };

      const response = await posService.redeemVoucher(input);
      const resData = (response as any)?.data ?? (response as any);
      if (response.success && resData) {
        setStep('redeemed');
        toast.success(`Voucher Redeemed! Final amount: ₹${resData.finalAmount}`);
      } else {
        toast.error((response as any)?.message || resData?.message || 'Failed to redeem voucher');
      }
    } catch (error: any) {
      console.error('Redemption error:', error);
      toast.error(error.message || 'Failed to redeem voucher');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setVoucherCode('');
    setValidationResult(null);
    setInvoiceAmount(0);
    setStep('input');
  };

  // Derived flags for button enable/disable and UX hints
  const hasVoucherCode = !!voucherCode?.trim();
  const hasPositiveInvoice = !!invoiceAmount && invoiceAmount > 0;
  const hasStoreId = !!storeId?.trim();
  const hasStaffId = !!staffId?.trim();
  const hasCustomerId = !!customerId?.trim();

  const canValidate = !loading && hasVoucherCode && hasPositiveInvoice && hasStoreId;
  const canRedeem = !loading; // No validation - allow redeem even if fields are missing

  return (
    <RequirePermission permission={PERMISSIONS.VOUCHERS_REDEEM}>
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Voucher Redemption</h1>
            <p className="text-sm text-gray-600">
              Validate and redeem vouchers for in-store customers.
            </p>
          </div>
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 -mb-1 w-full sm:w-auto">
            <Button
              variant="outline"
              size="sm"
              className="border-gray-300 whitespace-nowrap shrink-0"
              onClick={() => setShowContextEditor((v) => !v)}
            >
              {showContextEditor ? 'Hide IDs' : 'Edit IDs'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-gray-300 whitespace-nowrap shrink-0"
              onClick={() => (window.location.href = '/seller/vouchers/redemptions')}
            >
              <Search className="mr-2 h-4 w-4 shrink-0" />
              View History
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-gray-300 whitespace-nowrap shrink-0"
              onClick={() => (window.location.href = '/seller/vouchers/available')}
            >
              <Ticket className="mr-2 h-4 w-4 shrink-0" />
              Available Vouchers
            </Button>
          </div>
        </div>

        {step === 'input' && (
          <Card className="space-y-6 border border-gray-200 bg-white p-6 shadow-sm">
            {/* Store/Staff context helper */}
            {(showContextEditor || !storeId || !staffId) && (
              <div className="rounded-md border border-amber-200 bg-amber-50 p-4">
                <div className="mb-3 text-sm font-medium text-amber-800">
                  Store/Staff details {(!storeId || !staffId) ? 'required to proceed' : ''}
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="storeId">Store ID</Label>
                    <Input
                      id="storeId"
                      value={storeId}
                      onChange={(e) => {
                        const v = e.target.value.trim();
                        setStoreId(v);
                        try {
                          if (v) localStorage.setItem('seller_store_id', v);
                        } catch { }
                      }}
                      placeholder="Enter your Store ID"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="staffId">Staff ID</Label>
                    <Input
                      id="staffId"
                      value={staffId}
                      onChange={(e) => {
                        const v = e.target.value.trim();
                        setStaffId(v);
                        try {
                          if (v) localStorage.setItem('seller_staff_id', v);
                        } catch { }
                      }}
                      placeholder="Enter your Staff ID"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customerId">Customer ID (required by backend)</Label>
                    <Input
                      id="customerId"
                      value={customerId}
                      onChange={(e) => setCustomerId(e.target.value.trim())}
                      placeholder="Customer ID for linking redemption"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="invoiceAmount">Invoice Amount (₹) *</Label>
                <Input
                  id="invoiceAmount"
                  type="number"
                  value={invoiceAmount || ''}
                  onChange={(e) => setInvoiceAmount(parseFloat(e.target.value) || 0)}
                  placeholder="Enter invoice amount"
                  min="0"
                  step="0.01"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="voucherCode">Voucher Code *</Label>
                <Input
                  id="voucherCode"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                  onKeyDown={(e) => e.key === 'Enter' && handleValidate()}
                  placeholder="Enter voucher code"
                  className="font-mono"
                  maxLength={20}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Button
                variant="outline"
                className="w-full border-gray-300 sm:w-auto"
                onClick={() => toast('QR scanner will be available soon', { icon: '📷' })}
              >
                <Scan className="mr-2 h-4 w-4" />
                Scan QR Code
              </Button>
              <div className="flex w-full gap-2 sm:w-auto">
                <Button
                  onClick={handleValidate}
                  disabled={!canValidate}
                  className="w-full sm:w-auto"
                >
                  {loading ? 'Validating...' : 'Validate'}
                </Button>
                <Button
                  onClick={handleValidateAndRedeem}
                  disabled={!canRedeem}
                  className="w-full sm:w-auto"
                >
                  {loading ? 'Processing...' : 'Redeem'}
                </Button>
              </div>
            </div>
          </Card>
        )}

        {step === 'validated' && validationResult && (
          <Card className="space-y-6 border border-emerald-200 bg-white p-6 shadow-sm ring-1 ring-emerald-100">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-emerald-50 p-3">
                <Check className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-emerald-700">Voucher is valid</h2>
                <p className="text-sm text-gray-600">{validationResult.voucher?.name}</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <SummaryRow label="Voucher Code" value={voucherCode} />
              <SummaryRow label="Type" value={validationResult.voucher?.voucherType ?? '—'} />
              <SummaryRow label="Invoice Amount" value={`₹${invoiceAmount.toFixed(2)}`} />
              <SummaryRow
                label="Discount"
                value={`₹${(validationResult.discount?.discountAmount || 0).toFixed(2)}`}
              />
              <SummaryRow
                label="Final Amount"
                value={`₹${Math.max(
                  0,
                  invoiceAmount - (validationResult.discount?.discountAmount || 0)
                ).toFixed(2)}`}
              />
              <SummaryRow
                label="Channel"
                value={validationResult.voucher?.redemptionChannel ?? '—'}
              />
              {customerId ? (
                <SummaryRow label="Customer ID" value={customerId} />
              ) : (
                <SummaryRow label="Customer ID" value={'—'} />
              )}
              {validationResult?.owner && (
                <SummaryRow label="Customer" value={`${validationResult.owner.name || '—'}${validationResult.owner.email ? ' • ' + validationResult.owner.email : ''}${validationResult.owner.phoneNumber ? ' • ' + validationResult.owner.phoneNumber : ''}`} />
              )}
              {voucherDetails?.status && (
                <SummaryRow label="Status" value={voucherDetails.status} />
              )}
              {voucherDetails?.validity?.startDate && (
                <SummaryRow label="Valid From" value={new Date(voucherDetails.validity.startDate).toLocaleString()} />
              )}
              {voucherDetails?.validity?.endDate && (
                <SummaryRow label="Valid Until" value={new Date(voucherDetails.validity.endDate).toLocaleString()} />
              )}
              {typeof voucherDetails?.conditions?.minOrderValue === 'number' && (
                <SummaryRow label="Min Order Value" value={`₹${voucherDetails.conditions.minOrderValue}`} />
              )}
              {typeof voucherDetails?.conditions?.maxOrderValue === 'number' && (
                <SummaryRow label="Max Order Value" value={`₹${voucherDetails.conditions.maxOrderValue}`} />
              )}
              {typeof voucherDetails?.usageLimits?.perUserLimit === 'number' && (
                <SummaryRow label="Per-User Limit" value={`${voucherDetails.usageLimits.perUserLimit}`} />
              )}
              {typeof voucherDetails?.usageLimits?.totalLimit === 'number' && (
                <SummaryRow label="Total Limit" value={`${voucherDetails.usageLimits.totalLimit}`} />
              )}
              {Array.isArray(voucherDetails?.storeEligibility?.storeIds) && (
                <SummaryRow label="Eligible Stores" value={`${voucherDetails.storeEligibility.storeIds.length}`} />
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" className="border-gray-300" onClick={handleReset}>
                Cancel
              </Button>
              <Button onClick={handleRedeem} disabled={!canRedeem}>
                {loading ? 'Redeeming...' : 'Confirm & Redeem'}
              </Button>
            </div>
          </Card>
        )}

        {step === 'redeemed' && (
          <Card className="space-y-6 border border-blue-200 bg-white p-6 shadow-sm ring-1 ring-blue-100">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-50 p-3">
                <Ticket className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-blue-700">Voucher redeemed</h2>
                <p className="text-sm text-gray-600">
                  Keep this confirmation for your settlement records.
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <SummaryRow label="Voucher Code" value={voucherCode} />
              <SummaryRow label="Original Amount" value={`₹${invoiceAmount.toFixed(2)}`} />
              <SummaryRow
                label="Discount Applied"
                value={`₹${(validationResult?.discount?.discountAmount || 0).toFixed(2)}`}
              />
              <SummaryRow
                label="Final Charged"
                value={`₹${Math.max(
                  0,
                  invoiceAmount - (validationResult?.discount?.discountAmount || 0)
                ).toFixed(2)}`}
              />
            </div>

            <Button onClick={handleReset}>Start New Redemption</Button>
          </Card>
        )}
      </div>
    </RequirePermission>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-gray-900">{value}</p>
    </div>
  );
}

