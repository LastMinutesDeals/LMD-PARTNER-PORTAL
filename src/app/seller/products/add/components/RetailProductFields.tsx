'use client';

import { Store, Shield, Package } from 'lucide-react';

interface RetailProductFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
}

export default function RetailProductFields({ typeSpecific, updateTypeSpecific }: RetailProductFieldsProps) {
  const updateField = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      retail: {
        ...typeSpecific.retail,
        [field]: value
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Store className="h-5 w-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">Retail Product Details</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* FSSAI License Number */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            FSSAI License Number
          </label>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={typeSpecific.retail?.fssai_license || ''}
              onChange={(e) => updateField('fssai_license', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter 14-digit FSSAI license number"
              pattern="[0-9]{14}"
              maxLength={14}
            />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Optional. Enter your 14-digit FSSAI license number if applicable.
          </p>
        </div>

        {/* Product Weight */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Weight (grams)
          </label>
          <input
            type="number"
            value={typeSpecific.retail?.weight || ''}
            onChange={(e) => updateField('weight', parseFloat(e.target.value) || 0)}
            min="0"
            step="0.01"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00"
          />
        </div>

        {/* Product Dimensions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dimensions (cm)
          </label>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              value={typeSpecific.retail?.length || ''}
              onChange={(e) => updateField('length', parseFloat(e.target.value) || 0)}
              placeholder="Length"
              min="0"
              step="0.1"
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              value={typeSpecific.retail?.width || ''}
              onChange={(e) => updateField('width', parseFloat(e.target.value) || 0)}
              placeholder="Width"
              min="0"
              step="0.1"
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              value={typeSpecific.retail?.height || ''}
              onChange={(e) => updateField('height', parseFloat(e.target.value) || 0)}
              placeholder="Height"
              min="0"
              step="0.1"
              className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Warranty Period */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Warranty Period (months)
          </label>
          <input
            type="number"
            value={typeSpecific.retail?.warranty_period || ''}
            onChange={(e) => updateField('warranty_period', parseInt(e.target.value) || 0)}
            min="0"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
        </div>

        {/* Country of Origin */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Country of Origin
          </label>
          <select
            value={typeSpecific.retail?.country_of_origin || ''}
            onChange={(e) => updateField('country_of_origin', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Country</option>
            <option value="India">India</option>
            <option value="China">China</option>
            <option value="USA">USA</option>
            <option value="Germany">Germany</option>
            <option value="Japan">Japan</option>
            <option value="South Korea">South Korea</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Barcode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Barcode
          </label>
          <input
            type="text"
            value={typeSpecific.retail?.barcode || ''}
            onChange={(e) => updateField('barcode', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter product barcode"
          />
        </div>

        {/* SKU */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            SKU (Stock Keeping Unit)
          </label>
          <input
            type="text"
            value={typeSpecific.retail?.sku || ''}
            onChange={(e) => updateField('sku', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter SKU"
          />
        </div>

        {/* Product Condition */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Condition
          </label>
          <select
            value={typeSpecific.retail?.condition || 'new'}
            onChange={(e) => updateField('condition', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="new">New</option>
            <option value="refurbished">Refurbished</option>
            <option value="used">Used</option>
            <option value="vintage">Vintage</option>
          </select>
        </div>

        {/* Is Returnable */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_returnable"
              checked={typeSpecific.retail?.is_returnable || false}
              onChange={(e) => updateField('is_returnable', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="is_returnable" className="text-sm font-medium text-gray-700">
              Product is returnable
            </label>
          </div>
          <p className="text-sm text-gray-500 mt-1 ml-7">
            Allow customers to return this product within the specified return period
          </p>
        </div>
      </div>
    </div>
  );
} 