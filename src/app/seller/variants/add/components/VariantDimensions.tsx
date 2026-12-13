'use client';

import { Ruler, Weight } from 'lucide-react';

interface VariantDimensionsProps {
  formData: {
    dimensions: {
      length?: number;
      width?: number;
      height?: number;
      weight?: number;
      unit: 'cm' | 'inch' | 'kg' | 'g' | 'lb';
    };
  };
  updateFormData: (field: any, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
}

export default function VariantDimensions({ formData, updateFormData, updateNestedField }: VariantDimensionsProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Ruler className="h-5 w-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-900">Product Dimensions</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Length */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Length
          </label>
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.dimensions.length || ''}
              onChange={(e) => updateNestedField('dimensions', 'length', e.target.value ? parseFloat(e.target.value) : undefined)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
        </div>

        {/* Width */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Width
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={formData.dimensions.width || ''}
            onChange={(e) => updateNestedField('dimensions', 'width', e.target.value ? parseFloat(e.target.value) : undefined)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00"
          />
        </div>

        {/* Height */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Height
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={formData.dimensions.height || ''}
            onChange={(e) => updateNestedField('dimensions', 'height', e.target.value ? parseFloat(e.target.value) : undefined)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00"
          />
        </div>

        {/* Weight */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Weight
          </label>
          <div className="flex items-center gap-2">
            <Weight className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.dimensions.weight || ''}
              onChange={(e) => updateNestedField('dimensions', 'weight', e.target.value ? parseFloat(e.target.value) : undefined)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0.00"
            />
          </div>
        </div>

        {/* Unit */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Unit of Measurement
          </label>
          <select
            value={formData.dimensions.unit}
            onChange={(e) => updateNestedField('dimensions', 'unit', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="cm">Centimeters (cm)</option>
            <option value="inch">Inches (inch)</option>
            <option value="kg">Kilograms (kg)</option>
            <option value="g">Grams (g)</option>
            <option value="lb">Pounds (lb)</option>
          </select>
          <p className="text-sm text-gray-500 mt-1">
            Select the unit for dimensions and weight
          </p>
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
        <p className="text-sm text-gray-600">
          <strong>Note:</strong> Dimensions and weight are used for shipping calculations and product display.
        </p>
      </div>
    </div>
  );
} 