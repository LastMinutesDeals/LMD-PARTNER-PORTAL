'use client';

import { Package, Tag, FileText } from 'lucide-react';

interface RetailVariantFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
}

export default function RetailVariantFields({ typeSpecific, updateTypeSpecific }: RetailVariantFieldsProps) {
  const handleFieldChange = (field: string, value: any) => {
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
        <Package className="h-5 w-5 text-green-600" />
        <h2 className="text-lg font-semibold text-gray-900">Retail Product Specific Fields</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Product Condition */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product Condition
          </label>
          <select
            value={typeSpecific?.retail?.condition || ''}
            onChange={(e) => handleFieldChange('condition', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select condition</option>
            <option value="new">New</option>
            <option value="like_new">Like New</option>
            <option value="excellent">Excellent</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
          </select>
        </div>


        {/* Model */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Model
          </label>
          <input
            type="text"
            value={typeSpecific?.retail?.model || ''}
            onChange={(e) => handleFieldChange('model', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter model number"
          />
        </div>

        {/* Warranty */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Warranty (months)
          </label>
          <input
            type="number"
            min="0"
            value={typeSpecific?.retail?.warranty_months || ''}
            onChange={(e) => handleFieldChange('warranty_months', e.target.value ? parseInt(e.target.value) : undefined)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="12"
          />
        </div>

        {/* Expiry Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Expiry Date
          </label>
          <input
            type="date"
            value={typeSpecific?.retail?.expiry_date || ''}
            onChange={(e) => handleFieldChange('expiry_date', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Batch Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Batch Number
          </label>
          <input
            type="text"
            value={typeSpecific?.retail?.batch_number || ''}
            onChange={(e) => handleFieldChange('batch_number', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter batch number"
          />
        </div>

        {/* FSSAI License */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            FSSAI License Number
          </label>
          <input
            type="text"
            value={typeSpecific?.retail?.fssai_license || ''}
            onChange={(e) => handleFieldChange('fssai_license', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter FSSAI license number"
          />
        </div>

        {/* Country of Origin */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Country of Origin
          </label>
          <input
            type="text"
            value={typeSpecific?.retail?.country_of_origin || ''}
            onChange={(e) => handleFieldChange('country_of_origin', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., India, China, USA"
          />
        </div>
      </div>

      {/* Additional Features */}
      <div className="mt-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Additional Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.retail?.is_organic || false}
              onChange={(e) => handleFieldChange('is_organic', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Organic Product</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.retail?.is_gluten_free || false}
              onChange={(e) => handleFieldChange('is_gluten_free', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Gluten Free</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.retail?.is_vegan || false}
              onChange={(e) => handleFieldChange('is_vegan', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Vegan</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.retail?.is_halal || false}
              onChange={(e) => handleFieldChange('is_halal', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Halal Certified</span>
          </label>
        </div>
      </div>

      <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
        <p className="text-sm text-green-800">
          <strong>Note:</strong> These fields are specific to retail products and help customers make informed purchasing decisions.
        </p>
      </div>
    </div>
  );
} 