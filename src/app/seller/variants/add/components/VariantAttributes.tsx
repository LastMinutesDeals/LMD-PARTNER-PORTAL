'use client';

import { Plus, X, Tag } from 'lucide-react';

interface VariantAttributesProps {
  formData: {
    attributes: Array<{ name: string; value: string }>;
  };
  updateFormData: (field: any, value: any) => void;
}

export default function VariantAttributes({ formData, updateFormData }: VariantAttributesProps) {
  const handleAttributeChange = (index: number, field: 'name' | 'value', value: string) => {
    const newAttributes = [...formData.attributes];
    newAttributes[index][field] = value;
    updateFormData('attributes', newAttributes);
  };

  const addAttribute = () => {
    updateFormData('attributes', [...formData.attributes, { name: '', value: '' }]);
  };

  const removeAttribute = (index: number) => {
    const newAttributes = formData.attributes.filter((_, i) => i !== index);
    updateFormData('attributes', newAttributes);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Tag className="h-5 w-5 text-purple-600" />
        <h2 className="text-lg font-semibold text-gray-900">Variant Attributes</h2>
      </div>

      <div className="space-y-4">
        {formData.attributes.map((attribute, index) => (
          <div key={index} className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Attribute Name
              </label>
              <input
                type="text"
                value={attribute.name}
                onChange={(e) => handleAttributeChange(index, 'name', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Color, Size, Material"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Attribute Value
              </label>
              <input
                type="text"
                value={attribute.value}
                onChange={(e) => handleAttributeChange(index, 'value', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Red, Large, Cotton"
              />
            </div>
            {formData.attributes.length > 1 && (
              <button
                type="button"
                onClick={() => removeAttribute(index)}
                className="mt-6 p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                title="Remove attribute"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}

        <button
          type="button"
          onClick={addAttribute}
          className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg border border-dashed border-blue-300"
        >
          <Plus className="h-4 w-4" />
          Add Attribute
        </button>
      </div>

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Use attributes to define specific characteristics of this variant, such as color, size, material, etc.
        </p>
      </div>
    </div>
  );
} 