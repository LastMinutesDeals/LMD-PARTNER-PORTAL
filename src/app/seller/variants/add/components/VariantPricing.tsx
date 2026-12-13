'use client';

import { DollarSign, Percent, TrendingDown, Calculator, Info } from 'lucide-react';
import { useEffect, useState } from 'react';

interface VariantPricingProps {
  formData: {
    enquiry_pricing?: {
      enabled?: boolean;
      public_label?: string;
    };
    price: {
      base_price: number;
      sale_price: number;
      discount_percentage: number;
      // New tax-inclusive pricing fields
      is_tax_inclusive?: boolean;
      tax_exclusive_price?: number;
      tax_inclusive_price?: number;
      tax_amount?: number;
      tax_percentage?: number;
    };
    deal_settings?: {
      is_deal_active: boolean;
      deal_info?: {
        deal_discount_percentage?: number;
        deal_start_date?: string;
        deal_end_date?: string;
      };
    };
  };
  updateFormData: (field: any, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
  categoryTaxPercentage?: number; // Tax percentage from category
}

export default function VariantPricing({ formData, updateFormData, updateNestedField, categoryTaxPercentage = 18 }: VariantPricingProps) {
  const [pricingMode, setPricingMode] = useState<'tax_inclusive' | 'tax_exclusive'>('tax_inclusive');
  const [activeTab, setActiveTab] = useState<'pricing' | 'deals' | 'summary'>('pricing');

  // Initialize tax-inclusive pricing if not set
  useEffect(() => {
    if (formData.price.is_tax_inclusive === undefined) {
      updateNestedField('price', 'is_tax_inclusive', true);
    }
    if (formData.price.tax_percentage === undefined) {
      updateNestedField('price', 'tax_percentage', categoryTaxPercentage);
    }
  }, []);

  // Tax calculation functions
  const calculateTaxInclusivePrice = (taxExclusivePrice: number, taxPercentage: number) => {
    return taxExclusivePrice * (1 + taxPercentage / 100);
  };

  const calculateTaxExclusivePrice = (taxInclusivePrice: number, taxPercentage: number) => {
    return taxInclusivePrice / (1 + taxPercentage / 100);
  };

  const calculateTaxAmount = (price: number, taxPercentage: number, isInclusive: boolean) => {
    if (isInclusive) {
      return price - calculateTaxExclusivePrice(price, taxPercentage);
    } else {
      return price * (taxPercentage / 100);
    }
  };

  // Auto-calculate tax amounts when prices change
  useEffect(() => {
    const taxPercentage = formData.price.tax_percentage || categoryTaxPercentage;
    const isTaxInclusive = formData.price.is_tax_inclusive !== false;

    if (formData.price.base_price > 0) {
      if (isTaxInclusive) {
        // Base price is tax-inclusive
        const taxExclusivePrice = calculateTaxExclusivePrice(formData.price.base_price, taxPercentage);
        const taxAmount = calculateTaxAmount(formData.price.base_price, taxPercentage, true);

        updateNestedField('price', 'tax_inclusive_price', formData.price.base_price);
        updateNestedField('price', 'tax_exclusive_price', taxExclusivePrice);
        updateNestedField('price', 'tax_amount', taxAmount);
      } else {
        // Base price is tax-exclusive
        const taxInclusivePrice = calculateTaxInclusivePrice(formData.price.base_price, taxPercentage);
        const taxAmount = calculateTaxAmount(formData.price.base_price, taxPercentage, false);

        updateNestedField('price', 'tax_exclusive_price', formData.price.base_price);
        updateNestedField('price', 'tax_inclusive_price', taxInclusivePrice);
        updateNestedField('price', 'tax_amount', taxAmount);
      }
    }
  }, [formData.price.base_price, formData.price.tax_percentage, formData.price.is_tax_inclusive, categoryTaxPercentage]);

  // Auto-calculate discount percentage when base price and sale price are both set
  useEffect(() => {
    if (formData.price.base_price > 0 && formData.price.sale_price && formData.price.sale_price > 0) {
      const calculatedDiscount = ((formData.price.base_price - formData.price.sale_price) / formData.price.base_price) * 100;
      const roundedDiscount = Math.round(calculatedDiscount);

      if (roundedDiscount !== formData.price.discount_percentage) {
        updateNestedField('price', 'discount_percentage', roundedDiscount);
      }
    }
  }, [formData.price.base_price, formData.price.sale_price]);

  // Check if deal is active
  const isDealActive = formData.deal_settings?.is_deal_active &&
    formData.deal_settings?.deal_info?.deal_discount_percentage &&
    formData.deal_settings?.deal_info?.deal_discount_percentage > 0;

  const calculateSalePrice = () => {
    // Priority 1: If sale_price is explicitly set, use it
    if (formData.price.sale_price && formData.price.sale_price > 0) {
      return formData.price.sale_price;
    }

    // Priority 2: If deal is active, apply deal discount
    if (isDealActive) {
      const dealDiscount = formData.deal_settings?.deal_info?.deal_discount_percentage || 0;
      return formData.price.base_price * (1 - dealDiscount / 100);
    }

    // Priority 3: If regular discount percentage is set, use it
    if (formData.price.discount_percentage && formData.price.discount_percentage > 0) {
      return formData.price.base_price * (1 - formData.price.discount_percentage / 100);
    }

    // Priority 4: Fall back to base price
    return formData.price.base_price;
  };

  const finalPrice = calculateSalePrice();
  const isAutoCalculated = formData.price.base_price > 0 && formData.price.sale_price && formData.price.sale_price > 0;
  const taxPercentage = formData.price.tax_percentage || categoryTaxPercentage;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-6">
        <DollarSign className="h-5 w-5 text-gray-600" />
        <h2 className="text-lg font-semibold text-gray-900">Pricing & Deals</h2>
        <span className="text-sm text-gray-500">Set your product price and create deals</span>
      </div>

      {/* Tab Navigation */}
      <div className="flex sm:flex-row flex-wrap sm:space-x-1 gap-1 sm:gap-0 bg-gray-100 p-1 rounded-lg mb-6">
        {[
          { id: 'pricing', label: 'Pricing', icon: <DollarSign className="h-4 w-4" /> },
          { id: 'deals', label: 'Deals', icon: <TrendingDown className="h-4 w-4" /> },
          { id: 'summary', label: 'Summary', icon: <Calculator className="h-4 w-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as 'pricing' | 'deals' | 'summary')}
            className={`flex flex-1 items-center justify-center gap-1.5 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${activeTab === tab.id
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
          >
            <span className="shrink-0">{tab.icon}</span>
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="min-h-[400px]">
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            <div className="rounded-lg border border-amber-200 bg-amber-50/60 p-4 space-y-3">
              <div className="flex items-start gap-3">
                <input
                  id="enquiry-pricing-enabled"
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-gray-300"
                  checked={!!formData.enquiry_pricing?.enabled}
                  onChange={(e) =>
                    updateFormData('enquiry_pricing', {
                      ...(formData.enquiry_pricing || {}),
                      enabled: e.target.checked,
                      public_label:
                        formData.enquiry_pricing?.public_label ||
                        'Price on request',
                    })
                  }
                />
                <div>
                  <label
                    htmlFor="enquiry-pricing-enabled"
                    className="text-sm font-medium text-gray-900 cursor-pointer"
                  >
                    Hide price on the website (enquiry only)
                  </label>
                  <p className="text-xs text-gray-600 mt-1">
                    Guests see your label (e.g. &quot;Starts from — enquire&quot;) and submit a request.
                    You still set internal base price below for records.
                  </p>
                </div>
              </div>
              {formData.enquiry_pricing?.enabled && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Public label
                  </label>
                  <input
                    type="text"
                    value={formData.enquiry_pricing?.public_label || ''}
                    onChange={(e) =>
                      updateFormData('enquiry_pricing', {
                        ...(formData.enquiry_pricing || {}),
                        enabled: true,
                        public_label: e.target.value.slice(0, 120),
                      })
                    }
                    className="w-full max-w-md border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    placeholder="Price on request"
                  />
                </div>
              )}
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Set Your Base Price</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Base Price (What customers will pay)
                  </label>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-gray-400" />
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formData.price.base_price || ''}
                      onChange={(e) => updateNestedField('price', 'base_price', Math.round(parseFloat(e.target.value) || 0))}
                      required
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      placeholder="1000"
                    />
                    <span className="text-sm text-gray-500">₹</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    This price includes tax - customers pay exactly this amount
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tax Rate (from category)
                  </label>
                  <div className="flex items-center gap-2">
                    <Percent className="h-4 w-4 text-gray-400" />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={taxPercentage}
                      onChange={(e) => updateNestedField('price', 'tax_percentage', parseFloat(e.target.value) || 0)}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      placeholder="18.00"
                    />
                    <span className="text-sm text-gray-500">%</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Automatically set from your product category
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Create a Sale (Optional)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sale Price (Special offer price)
                  </label>
                  <div className="flex items-center gap-2">
                    <TrendingDown className="h-4 w-4 text-gray-400" />
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formData.price.sale_price || ''}
                      onChange={(e) => updateNestedField('price', 'sale_price', e.target.value ? Math.round(parseFloat(e.target.value)) : 0)}
                      className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500"
                      placeholder="800"
                    />
                    <span className="text-sm text-gray-500">₹</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    Leave empty to use base price, or set a lower price for sale
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount Percentage
                    {isAutoCalculated && <span className="text-gray-600 text-xs ml-1">(Auto-calculated)</span>}
                  </label>
                  <div className="flex items-center gap-2">
                    <Percent className="h-4 w-4 text-gray-400" />
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="1"
                      value={formData.price.discount_percentage || ''}
                      onChange={(e) => {
                        if (!isAutoCalculated) {
                          updateNestedField('price', 'discount_percentage', e.target.value ? Math.round(parseFloat(e.target.value)) : 0);
                        }
                      }}
                      disabled={!!isAutoCalculated}
                      className={`flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gray-500 ${isAutoCalculated ? 'bg-gray-100 text-gray-600 cursor-not-allowed' : ''
                        }`}
                      placeholder="20"
                    />
                    <span className="text-sm text-gray-500">%</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {isAutoCalculated ? 'Auto-calculated from sale price' : 'Set discount percentage'}
                  </p>
                </div>
              </div>
            </div>

            {/* Warning if sale price is higher than base price */}
            {formData.price.sale_price && formData.price.base_price && formData.price.sale_price > formData.price.base_price && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">
                  ⚠️ Sale price cannot be higher than base price
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'deals' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Deal Settings</h3>
              <p className="text-sm text-gray-600 mb-4">
                Configure special deals that will override your regular pricing. These settings are managed in the Deal Settings section below.
              </p>

              {/* Deal Status */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Deal Status</h4>
                    <p className="text-sm text-gray-600">
                      {isDealActive ? 'Active deal will override regular pricing' : 'No active deals - regular pricing applies'}
                    </p>
                  </div>
                  <div className="text-right">
                    {isDealActive ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Deal Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        No Deal
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Deal Preview */}
              {isDealActive && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-3">Deal Preview</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white p-3 rounded border">
                      <div className="text-gray-600 text-sm">Deal Discount</div>
                      <div className="font-bold text-gray-800 text-lg">
                        {formData.deal_settings?.deal_info?.deal_discount_percentage}% OFF
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded border">
                      <div className="text-gray-600 text-sm">Original Price</div>
                      <div className="font-semibold text-gray-500 line-through">
                        ₹{Math.round(formData.price.base_price)}
                      </div>
                    </div>
                    <div className="bg-white p-3 rounded border">
                      <div className="text-gray-600 text-sm">Deal Price</div>
                      <div className="font-bold text-gray-800 text-xl">
                        ₹{Math.round(finalPrice)}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mt-3">
                    Customers will see this special deal price on the platform!
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'summary' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Summary</h3>

              {/* Current Pricing Display */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6">
                <div className="text-center">
                  <div className="text-gray-600 text-sm mb-1">Final Customer Price</div>
                  <div className="font-bold text-gray-800 text-4xl">
                    ₹{Math.round(finalPrice)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {isDealActive ? 'Deal price (includes tax)' :
                      finalPrice !== formData.price.base_price ? 'Sale price (includes tax)' :
                        'Base price (includes tax)'}
                  </div>
                </div>
              </div>

              {/* Tax Breakdown */}
              {formData.price.base_price > 0 && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-4">Tax Breakdown</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                        <div className="text-gray-600 font-medium">Customer Pays</div>
                      </div>
                      <div className="font-bold text-2xl text-gray-800">₹{Math.round(finalPrice)}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {isDealActive ? 'Deal price (includes tax)' : 'Final price (includes tax)'}
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                        <div className="text-gray-600 font-medium">You Receive</div>
                      </div>
                      <div className="font-bold text-2xl text-gray-800">
                        ₹{Math.round((formData.price.is_tax_inclusive !== false
                          ? formData.price.tax_exclusive_price
                          : formData.price.tax_inclusive_price) || 0)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">After tax deduction</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                        <div className="text-gray-600 font-medium">Tax ({taxPercentage}%)</div>
                      </div>
                      <div className="font-bold text-2xl text-gray-800">
                        ₹{Math.round(formData.price.tax_amount || 0)}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Goes to government</div>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-gray-600 mt-0.5 flex-shrink-0" />
                      <div className="text-xs text-gray-800">
                        <p className="font-medium mb-1">How it works:</p>
                        <p>Customers pay ₹{Math.round(finalPrice)} (tax included). You receive ₹{Math.round(formData.price.tax_exclusive_price || 0)} after we deduct ₹{Math.round(formData.price.tax_amount || 0)} tax.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 