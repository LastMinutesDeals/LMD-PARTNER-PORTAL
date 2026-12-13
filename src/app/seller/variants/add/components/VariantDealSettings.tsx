'use client';

import { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  Tag, 
  Percent, 
  Users, 
  Zap, 
  Star,
  Crown,
  Eye,
  Plus,
  X,
  Settings,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  TrendingDown
} from 'lucide-react';

interface DealInfo {
  is_deal: boolean;
  deal_start_date?: Date;
  deal_end_date?: Date;
  deal_quantity?: number;
  deal_sold: number;
  deal_type: string;
  deal_title?: string;
  deal_description?: string;
  max_purchase_per_user: number;
  deal_discount_percentage?: number;
  original_sale_price?: number | null;
  original_discount_percentage?: number | null;
}

interface VariantDealSettingsProps {
  dealInfo: DealInfo;
  updateDealInfo: (info: DealInfo) => void;
  productType?: string;
  basePrice?: number;
  productName?: string;
  productImage?: string;
}

export default function VariantDealSettings({
  dealInfo,
  updateDealInfo,
  productType = 'retail',
  basePrice = 0,
  productName = 'Product Name',
  productImage
}: VariantDealSettingsProps) {
  const [activeTab, setActiveTab] = useState<'basic' | 'advanced' | 'content'>('basic');

  // Safety check for undefined dealInfo
  if (!dealInfo) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center text-gray-500">
          <p>Loading deal settings...</p>
        </div>
      </div>
    );
  }

  const updateDealField = (field: string, value: any) => {
    updateDealInfo({
      ...dealInfo,
      [field]: value,
    });
  };

  // Simplified helper functions for the new structure

  const getDealTypeDescription = (type: string) => {
    switch (type) {
      case 'flash_sale':
        return 'Short-term sale with limited availability';
      case 'limited_time':
        return 'Time-limited offer with specific end date';
      case 'clearance':
        return 'End-of-season or discontinued item sale';
      case 'seasonal':
        return 'Season-specific promotional offer';
      default:
        return '';
    }
  };

  // Calculate sale price based on deal discount
  const calculateDealSalePrice = () => {
    if (!basePrice || basePrice <= 0) return 0;
    const discount = dealInfo.deal_discount_percentage || 0;
    return basePrice * (1 - discount / 100);
  };

  const dealSalePrice = calculateDealSalePrice();

  // Convert UTC date to IST datetime-local format for input
  const convertUTCToISTForInput = (date: Date | string | undefined): string => {
    if (!date) return '';
    const dateObj = new Date(date);
    // Get the date/time components in IST
    const istString = dateObj.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    // Convert to datetime-local format (YYYY-MM-DDTHH:mm)
    // Format: "DD/MM/YYYY, HH:mm" -> "YYYY-MM-DDTHH:mm"
    const [datePart, timePart] = istString.split(', ');
    const [day, month, year] = datePart.split('/');
    return `${year}-${month}-${day}T${timePart}`;
  };

  // Convert IST datetime-local input to UTC Date for storage
  const convertISTInputToUTC = (istDateTimeString: string): Date => {
    if (!istDateTimeString) return new Date();
    // Parse the datetime-local value (treats it as IST)
    const [datePart, timePart] = istDateTimeString.split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hours, minutes] = timePart.split(':').map(Number);
    
    // Create a date string in IST format
    const istDateString = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00+05:30`;
    
    // Parse as IST and convert to Date (will be stored as UTC internally)
    return new Date(istDateString);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-gray-600" />
          <h2 className="text-lg font-semibold text-gray-900">Create Special Deals</h2>
          <span className="text-sm text-gray-500">Attract customers with limited-time offers</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-medium text-gray-700">Enable Deal</div>
            <div className="text-xs text-gray-500">Turn on to create special pricing</div>
          </div>
          <button
            type="button"
            onClick={() => updateDealField('is_deal', !dealInfo.is_deal)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              dealInfo.is_deal ? 'bg-gray-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                dealInfo.is_deal ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Deal Status Info */}
      {!dealInfo.is_deal && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">
                <strong>Deal is currently disabled.</strong> Turn on the toggle above to create special pricing and promotional features for your product.
              </p>
            </div>
          </div>
        </div>
      )}

      {dealInfo.is_deal && (
        <>
          {/* Step-by-Step Deal Creation */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-gray-600 text-white rounded-full flex items-center justify-center text-sm font-bold">1</div>
              <h3 className="text-md font-semibold text-gray-900">Deal Basics</h3>
              <span className="text-sm text-gray-500">Set discount and timing</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Deal Discount Percentage */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  💰 Deal Discount Percentage *
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    placeholder="20"
                    value={dealInfo.deal_discount_percentage || ''}
                    onChange={(e) => updateDealField('deal_discount_percentage', parseFloat(e.target.value) || 0)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <span className="text-sm text-gray-500">%</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Discount percentage to apply to base price (e.g., 20 for 20% off)
                </p>
              </div>

              {/* Deal Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Deal Type
                </label>
                <select
                  value={dealInfo.deal_type || 'limited_time'}
                  onChange={(e) => updateDealField('deal_type', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="flash_sale">⚡ Flash Sale - Quick limited offer</option>
                  <option value="limited_time">⏰ Limited Time - Time-based discount</option>
                  <option value="clearance">🧹 Clearance - End of season sale</option>
                  <option value="seasonal">🎄 Seasonal - Holiday/seasonal offer</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {getDealTypeDescription(dealInfo.deal_type || 'limited_time')}
                </p>
              </div>
            </div>

            {/* Deal Price Preview */}
            {basePrice > 0 && dealInfo.deal_discount_percentage && dealInfo.deal_discount_percentage > 0 && (
              <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-purple-600" />
                  Deal Price Preview
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white p-3 rounded-lg border border-gray-200">
                    <div className="text-gray-600 text-xs mb-1">Original Price</div>
                    <div className="font-semibold text-gray-500 line-through text-lg">
                      ₹{Math.round(basePrice)}
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-lg border border-gray-200">
                    <div className="text-gray-600 text-xs mb-1">Discount</div>
                    <div className="font-bold text-purple-600 text-lg">
                      {dealInfo.deal_discount_percentage}% OFF
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded-lg border-2 border-purple-400">
                    <div className="text-gray-600 text-xs mb-1">Deal Price</div>
                    <div className="font-bold text-gray-900 text-xl">
                      ₹{Math.round(dealSalePrice)}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-3">
                  ⚡ Customers will see this special deal price when the deal is active!
                </p>
                <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-blue-800">
                      <p className="font-medium mb-1">Price Restoration:</p>
                      <p>When this deal expires, the sale price will automatically restore to the previous sale price (if one existed) or return to the base price.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Deal Quantity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📦 Deal Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="100"
                  value={dealInfo.deal_quantity || ''}
                  onChange={(e) => updateDealField('deal_quantity', Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  How many items are available at this deal price
                </p>
              </div>
            </div>

            {/* Deal Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📅 Start Date
                </label>
                <input
                  type="datetime-local"
                  value={dealInfo.deal_start_date ? convertUTCToISTForInput(dealInfo.deal_start_date) : ''}
                  onChange={(e) => updateDealField('deal_start_date', convertISTInputToUTC(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-500 mt-1">Time is in IST (Indian Standard Time)</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📅 End Date
                </label>
                <input
                  type="datetime-local"
                  value={dealInfo.deal_end_date ? convertUTCToISTForInput(dealInfo.deal_end_date) : ''}
                  onChange={(e) => updateDealField('deal_end_date', convertISTInputToUTC(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-500 mt-1">Time is in IST (Indian Standard Time)</p>
              </div>
            </div>
          </div>

          {/* Additional Deal Settings */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold">2</div>
              <h3 className="text-md font-semibold text-gray-900">Optional Settings</h3>
              <span className="text-sm text-gray-500">Customize your deal further</span>
            </div>
            
            {/* Deal Title and Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🏷️ Deal Title
                </label>
                <input
                  type="text"
                  placeholder="e.g., Flash Sale - 50% Off!"
                  value={dealInfo.deal_title || ''}
                  onChange={(e) => updateDealField('deal_title', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📝 Deal Description
                </label>
                <textarea
                  placeholder="Describe your special offer..."
                  value={dealInfo.deal_description || ''}
                  onChange={(e) => updateDealField('deal_description', e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>

            {/* Max Purchase Per Customer */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🛒 Max Purchase Per Customer
                </label>
                <input
                  type="number"
                  min="1"
                  placeholder="5"
                  value={dealInfo.max_purchase_per_user || ''}
                  onChange={(e) => updateDealField('max_purchase_per_user', Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <p className="text-xs text-gray-500 mt-1">Limit how many each customer can buy</p>
              </div>
            </div>
          </div>

        </>
      )}
    </div>
  );
} 