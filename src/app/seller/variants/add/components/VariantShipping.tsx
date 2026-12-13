'use client';

import { Truck, Package, Zap } from 'lucide-react';

interface VariantShippingProps {
  formData: {
    shipping: {
      weight?: number;
      dimensions: {
        length?: number;
        width?: number;
        height?: number;
      };
      is_free_shipping: boolean;
      shipping_class: 'standard' | 'express' | 'priority';
    };
  };
  updateFormData: (field: any, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
}

export default function VariantShipping({ formData, updateFormData, updateNestedField }: VariantShippingProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Truck className="h-5 w-5 text-teal-600" />
        <h2 className="text-lg font-semibold text-gray-900">Shipping Information</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shipping Weight */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Shipping Weight (kg)
          </label>
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.shipping.weight || ''}
              onChange={(e) => updateNestedField('shipping', 'weight', e.target.value ? parseFloat(e.target.value) : undefined)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Weight used for shipping calculations
          </p>
        </div>

        {/* Shipping Class */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Shipping Class
          </label>
          <select
            value={formData.shipping.shipping_class}
            onChange={(e) => updateNestedField('shipping', 'shipping_class', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="standard">Standard Shipping</option>
            <option value="express">Express Shipping</option>
            <option value="priority">Priority Shipping</option>
          </select>
        </div>

        {/* Free Shipping Toggle */}
        <div className="md:col-span-2">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.shipping.is_free_shipping}
              onChange={(e) => updateNestedField('shipping', 'is_free_shipping', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm font-medium text-gray-700">Offer Free Shipping</span>
          </label>
          <p className="text-sm text-gray-500 mt-1 ml-7">
            When enabled, customers won't be charged for shipping this variant
          </p>
        </div>
      </div>

      {/* Shipping Dimensions */}
      <div className="mt-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Shipping Dimensions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Length (cm)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.shipping.dimensions.length || ''}
              onChange={(e) => updateNestedField('shipping', 'dimensions', {
                ...formData.shipping.dimensions,
                length: e.target.value ? parseFloat(e.target.value) : undefined
              })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Width (cm)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.shipping.dimensions.width || ''}
              onChange={(e) => updateNestedField('shipping', 'dimensions', {
                ...formData.shipping.dimensions,
                width: e.target.value ? parseFloat(e.target.value) : undefined
              })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Height (cm)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.shipping.dimensions.height || ''}
              onChange={(e) => updateNestedField('shipping', 'dimensions', {
                ...formData.shipping.dimensions,
                height: e.target.value ? parseFloat(e.target.value) : undefined
              })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
        </div>
      </div>

      {/* Shipping Info */}
      <div className="mt-4 p-3 bg-teal-50 border border-teal-200 rounded-lg">
        <div className="flex items-start gap-2">
          <Zap className="h-4 w-4 text-teal-600 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-teal-800">Shipping Information</p>
            <ul className="text-sm text-teal-700 mt-1 space-y-1">
              <li>• Shipping weight and dimensions affect shipping costs</li>
              <li>• Free shipping overrides shipping class settings</li>
              <li>• Express and priority shipping have additional costs</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
} 