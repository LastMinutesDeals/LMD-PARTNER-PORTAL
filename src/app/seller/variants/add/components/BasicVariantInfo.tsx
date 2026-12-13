'use client';

import { Package, Hash, Tag, RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface BasicVariantInfoProps {
  formData: {
    sku: string;
    variant_name: string;
    description?: string;
    status: string;
    barcode?: string;
    hsn_code?: string;
  };
  updateFormData: (field: any, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
  fieldErrors?: Record<string, string>;
}

export default function BasicVariantInfo({ formData, updateFormData, updateNestedField, fieldErrors = {} }: BasicVariantInfoProps) {
  const [isGeneratingBarcode, setIsGeneratingBarcode] = useState(false);

  const generateBarcode = async () => {
    setIsGeneratingBarcode(true);
    try {
      // Generate a temporary barcode on the frontend
      const timestamp = Date.now().toString();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000).toString();
      const generatedBarcode = `LMD${timestamp}${randomSuffix}`;

      updateFormData('barcode', generatedBarcode);
    } catch (error) {
      console.error('Error generating barcode:', error);
    } finally {
      setIsGeneratingBarcode(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Package className="h-5 w-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">Basic Variant Information</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SKU */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            SKU (Stock Keeping Unit) *
          </label>
          <div className="flex items-center gap-2">
            <Hash className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={formData.sku}
              onChange={(e) => updateFormData('sku', e.target.value)}
              required
              className={`flex-1 border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 ${fieldErrors.sku
                  ? 'border-red-300 focus:ring-red-500'
                  : 'border-gray-300 focus:ring-blue-500'
                }`}
              placeholder="Enter unique SKU"
            />
          </div>
          {fieldErrors.sku && (
            <p className="text-red-600 text-sm mt-1">{fieldErrors.sku}</p>
          )}
          <p className="text-sm text-gray-500 mt-1">
            Unique identifier for this variant
          </p>
        </div>

        {/* Variant Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Variant Name *
          </label>
          <input
            type="text"
            value={formData.variant_name}
            onChange={(e) => updateFormData('variant_name', e.target.value)}
            required
            className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 ${fieldErrors.variant_name
                ? 'border-red-300 focus:ring-red-500'
                : 'border-gray-300 focus:ring-blue-500'
              }`}
            placeholder="Enter variant name"
          />
          {fieldErrors.variant_name && (
            <p className="text-red-600 text-sm mt-1">{fieldErrors.variant_name}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            value={formData.status}
            onChange={(e) => updateFormData('status', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="sold_out">Sold Out</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {/* HSN Code */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            HSN Code
          </label>
          <input
            type="text"
            value={formData.hsn_code || ''}
            onChange={(e) => updateFormData('hsn_code', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter HSN code (4-8 digits)"
            pattern="[0-9]{4,8}"
            title="HSN code must be 4-8 digits"
          />
          <p className="text-sm text-gray-500 mt-1">
            Harmonized System of Nomenclature code for tax classification
          </p>
        </div>

        {/* Barcode */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Barcode
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 flex-1">
              <Tag className="h-4 w-4 text-gray-400 shrink-0" />
              <input
                type="text"
                value={formData.barcode || ''}
                onChange={(e) => updateFormData('barcode', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter barcode (optional)"
              />
            </div>
            <button
              type="button"
              onClick={generateBarcode}
              disabled={isGeneratingBarcode}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shrink-0 transition-colors"
              title="Generate unique barcode"
            >
              <RefreshCw className={`h-4 w-4 ${isGeneratingBarcode ? 'animate-spin' : ''}`} />
              <span className="text-sm font-medium">Generate</span>
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Product barcode for inventory management. Leave empty to auto-generate on save.
          </p>
        </div>
      </div>

      {/* Description - Full Width */}
      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Variant Description</label>
        <textarea
          value={formData.description || ''}
          onChange={(e) => updateFormData('description', e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          placeholder="Describe this variant, its features, and what makes it special..."
          rows={5}
        />
        <p className="text-sm text-gray-500 mt-1">
          Detailed description of this specific variant
        </p>
      </div>
    </div>
  );
} 