'use client';

import { useState } from 'react';
import { FileText, Plus, X } from 'lucide-react';

interface ProductSpecificationsProps {
  specifications: Array<{ name: string; value: string }>;
  onSpecificationsChange: (specifications: Array<{ name: string; value: string }>) => void;
}

export default function ProductSpecifications({ specifications, onSpecificationsChange }: ProductSpecificationsProps) {
  const [newSpecification, setNewSpecification] = useState({ name: '', value: '' });

  const addSpecification = () => {
    if (newSpecification.name && newSpecification.value) {
      onSpecificationsChange([...specifications, { ...newSpecification }]);
      setNewSpecification({ name: '', value: '' });
    }
  };

  const removeSpecification = (index: number) => {
    onSpecificationsChange(specifications.filter((_, i) => i !== index));
  };

  const updateSpecification = (index: number, field: 'name' | 'value', value: string) => {
    const updatedSpecifications = [...specifications];
    updatedSpecifications[index][field] = value;
    onSpecificationsChange(updatedSpecifications);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="h-5 w-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">Product Specifications</h2>
      </div>

      {/* Existing Specifications */}
      {specifications.length > 0 && (
        <div className="space-y-3 mb-4">
          {specifications.map((spec, index) => (
            <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <input
                type="text"
                value={spec.name}
                onChange={(e) => updateSpecification(index, 'name', e.target.value)}
                placeholder="Specification name"
                className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                value={spec.value}
                onChange={(e) => updateSpecification(index, 'value', e.target.value)}
                placeholder="Specification value"
                className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => removeSpecification(index)}
                className="text-red-500 hover:text-red-700 p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add New Specification */}
      <div className="border-t pt-4">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Add New Specification</h3>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={newSpecification.name}
            onChange={(e) => setNewSpecification({ ...newSpecification, name: e.target.value })}
            placeholder="Specification name (e.g., Weight, Dimensions)"
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            value={newSpecification.value}
            onChange={(e) => setNewSpecification({ ...newSpecification, value: e.target.value })}
            placeholder="Specification value (e.g., 500g, 10x5x2 cm)"
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={addSpecification}
            disabled={!newSpecification.name || !newSpecification.value}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500 mt-3">
        Add technical specifications and details about your product to help customers make informed decisions.
      </p>
    </div>
  );
} 