'use client';

import { useState } from 'react';
import { Tag, Plus, X } from 'lucide-react';

interface ProductAttributesProps {
  attributes: Array<{ name: string; value: string }>;
  onAttributesChange: (attributes: Array<{ name: string; value: string }>) => void;
}

export default function ProductAttributes({ attributes, onAttributesChange }: ProductAttributesProps) {
  const [newAttribute, setNewAttribute] = useState({ name: '', value: '' });

  const addAttribute = () => {
    if (newAttribute.name && newAttribute.value) {
      onAttributesChange([...attributes, { ...newAttribute }]);
      setNewAttribute({ name: '', value: '' });
    }
  };

  const removeAttribute = (index: number) => {
    onAttributesChange(attributes.filter((_, i) => i !== index));
  };

  const updateAttribute = (index: number, field: 'name' | 'value', value: string) => {
    const updatedAttributes = [...attributes];
    updatedAttributes[index][field] = value;
    onAttributesChange(updatedAttributes);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Tag className="h-5 w-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">Product Attributes</h2>
      </div>

      {/* Existing Attributes */}
      {attributes.length > 0 && (
        <div className="space-y-3 mb-4">
          {attributes.map((attr, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <input
                type="text"
                value={attr.name}
                onChange={(e) => updateAttribute(index, 'name', e.target.value)}
                placeholder="Attribute name"
                className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={attr.value}
                onChange={(e) => updateAttribute(index, 'value', e.target.value)}
                placeholder="Attribute value"
                className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => removeAttribute(index)}
                className="text-red-500 hover:text-red-700 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add New Attribute */}
      <div className="border-t pt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Add New Attribute</h3>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={newAttribute.name}
            onChange={(e) => setNewAttribute({ ...newAttribute, name: e.target.value })}
            placeholder="Attribute name (e.g., Color, Size)"
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            value={newAttribute.value}
            onChange={(e) => setNewAttribute({ ...newAttribute, value: e.target.value })}
            placeholder="Attribute value (e.g., Red, Large)"
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={addAttribute}
            disabled={!newAttribute.name || !newAttribute.value}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500 mt-3">
        Add product attributes like color, size, material, etc. to help customers find your product.
      </p>
    </div>
  );
} 