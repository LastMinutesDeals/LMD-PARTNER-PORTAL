'use client';

import { Settings, Search, Star, Shield } from 'lucide-react';
import { useState } from 'react';

interface ProductSettingsProps {
  formData: {
    product_type: string;
    warranty?: string;
    return_policy: {
      allowed: boolean;
      days: number;
      conditions: string[];
    };
    is_featured: boolean;
    is_best_seller: boolean;
    is_new_arrival: boolean;
    is_popular: boolean;
    is_trending: boolean;
    is_recommended: boolean;
    seo: {
      title?: string;
      description?: string;
      keywords: string[];
    };
  };
  updateFormData: (field: string, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
}

export default function ProductSettings({ formData, updateFormData, updateNestedField }: ProductSettingsProps) {
  const [newCondition, setNewCondition] = useState('');
  const [newKeyword, setNewKeyword] = useState('');

  const addCondition = () => {
    if (newCondition && !formData.return_policy.conditions.includes(newCondition)) {
      updateNestedField('return_policy', 'conditions', [...formData.return_policy.conditions, newCondition]);
      setNewCondition('');
    }
  };

  const removeCondition = (condition: string) => {
    updateNestedField('return_policy', 'conditions', 
      formData.return_policy.conditions.filter(c => c !== condition)
    );
  };

  const addKeyword = () => {
    if (newKeyword && !formData.seo.keywords.includes(newKeyword)) {
      updateNestedField('seo', 'keywords', [...formData.seo.keywords, newKeyword]);
      setNewKeyword('');
    }
  };

  const removeKeyword = (keyword: string) => {
    updateNestedField('seo', 'keywords', 
      formData.seo.keywords.filter(k => k !== keyword)
    );
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Settings className="h-5 w-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">
          {formData.product_type === 'event_ticket' ? 'Event Settings' : 'Product Settings'}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Product Flags */}
        <div className="md:col-span-2">
          <h3 className="text-md font-medium text-gray-700 mb-3">
            {formData.product_type === 'event_ticket' ? 'Event Flags' : 'Product Flags'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_featured"
                checked={formData.is_featured}
                onChange={(e) => updateFormData('is_featured', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="is_featured" className="text-sm font-medium text-gray-700">
                {formData.product_type === 'event_ticket' ? 'Featured Event' : 'Featured Product'}
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_best_seller"
                checked={formData.is_best_seller}
                onChange={(e) => updateFormData('is_best_seller', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="is_best_seller" className="text-sm font-medium text-gray-700">
                {formData.product_type === 'event_ticket' ? 'Top Event' : 'Best Seller'}
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_new_arrival"
                checked={formData.is_new_arrival}
                onChange={(e) => updateFormData('is_new_arrival', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="is_new_arrival" className="text-sm font-medium text-gray-700">
                {formData.product_type === 'event_ticket' ? 'New Event' : 'New Arrival'}
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_popular"
                checked={formData.is_popular}
                onChange={(e) => updateFormData('is_popular', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="is_popular" className="text-sm font-medium text-gray-700">
                Popular
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_trending"
                checked={formData.is_trending}
                onChange={(e) => updateFormData('is_trending', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="is_trending" className="text-sm font-medium text-gray-700">
                Trending
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_recommended"
                checked={formData.is_recommended}
                onChange={(e) => updateFormData('is_recommended', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="is_recommended" className="text-sm font-medium text-gray-700">
                Recommended
              </label>
            </div>
          </div>
        </div>

        {/* Warranty */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Warranty
          </label>
          <input
            type="text"
            value={formData.warranty || ''}
            onChange={(e) => updateFormData('warranty', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 1 year manufacturer warranty"
          />
        </div>

        {/* Return Policy */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Return Policy
          </label>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="return_allowed"
                checked={formData.return_policy.allowed}
                onChange={(e) => updateNestedField('return_policy', 'allowed', e.target.checked)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="return_allowed" className="text-sm text-gray-700">
                Allow returns
              </label>
            </div>
            {formData.return_policy.allowed && (
              <div>
                <input
                  type="number"
                  value={formData.return_policy.days}
                  onChange={(e) => updateNestedField('return_policy', 'days', parseInt(e.target.value) || 0)}
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Return period in days"
                />
              </div>
            )}
          </div>
        </div>

        {/* Return Conditions */}
        {formData.return_policy.allowed && (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Return Conditions
            </label>
            <div className="space-y-3">
              {formData.return_policy.conditions.map((condition, index) => (
                <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
                  <span className="text-sm text-gray-700 flex-1">{condition}</span>
                  <button
                    type="button"
                    onClick={() => removeCondition(condition)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value)}
                  placeholder="Add return condition"
                  className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={addCondition}
                  disabled={!newCondition}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SEO Section */}
      <div className="border-t pt-6 mt-6">
        <div className="flex items-center gap-2 mb-4">
          <Search className="h-5 w-5 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">SEO Settings</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* SEO Title */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              SEO Title
            </label>
            <input
              type="text"
              value={formData.seo.title || ''}
              onChange={(e) => updateNestedField('seo', 'title', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Enter SEO title for search engines"
            />
          </div>

          {/* SEO Description */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              SEO Description
            </label>
            <textarea
              value={formData.seo.description || ''}
              onChange={(e) => updateNestedField('seo', 'description', e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Enter SEO description for search engines"
            />
          </div>

          {/* SEO Keywords */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              SEO Keywords
            </label>
            <div className="space-y-3">
              {formData.seo.keywords.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.seo.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      {keyword}
                      <button
                        type="button"
                        onClick={() => removeKeyword(keyword)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={newKeyword}
                  onChange={(e) => setNewKeyword(e.target.value)}
                  placeholder="Add SEO keyword"
                  className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button
                  type="button"
                  onClick={addKeyword}
                  disabled={!newKeyword}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 