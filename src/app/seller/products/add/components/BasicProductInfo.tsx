'use client';

import { useState, useEffect } from 'react';
import { Package, Tag, FileText } from 'lucide-react';
// import QuillEditor from '@/components/QuillEditor';
// import RichTextContent from '@/components/RichTextContent';
import BrandSelector from '@/components/BrandSelector';

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category_id: string;
}

interface BasicProductInfoProps {
  formData: {
    name: string;
    slug?: string;
    sku?: string;
    description: string;
    brand: string;
    category: string;
    subcategory: string;
    hsn_code?: string;
    status: string;
    product_type: string;
  };
  updateFormData: (field: string, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
  isEdit?: boolean;
}

export default function BasicProductInfo({ formData, updateFormData, updateNestedField, isEdit = false }: BasicProductInfoProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [customBrandName, setCustomBrandName] = useState('');

  useEffect(() => {
    if (formData.product_type) {
      console.log('Fetching categories for product type:', formData.product_type);
      fetchCategories();
    }
  }, [formData.product_type]);

  useEffect(() => {
    if (formData.category) {
      fetchSubcategories(formData.category);
    } else {
      setSubcategories([]);
    }
  }, [formData.category]);

  // For edit mode, fetch subcategories when categories are loaded and category is pre-selected
  useEffect(() => {
    if (isEdit && categories.length > 0 && formData.category) {
      console.log('Edit mode: Fetching subcategories for category:', formData.category);
      fetchSubcategories(formData.category);
    }
  }, [categories, isEdit, formData.category]);

  // Debug: Log formData changes
  useEffect(() => {
    console.log('BasicProductInfo formData changed:', {
      category: formData.category,
      subcategory: formData.subcategory,
      product_type: formData.product_type,
      isEdit
    });
  }, [formData.category, formData.subcategory, formData.product_type, isEdit]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('admin_token');
      
      // Map product type to category type
      const getCategoryType = (productType: string) => {
        switch (productType) {
          case 'retail':
            return 'RETAIL';
          case 'movie_ticket':
            return 'MOVIES';
          case 'hotel_booking':
            return 'HOTELS';
          case 'event_ticket':
            return 'EVENTS';
          case 'buffet_ticket':
            return 'BUFFET';
          case 'service':
            return 'SERVICE';
          default:
            return 'RETAIL';
        }
      };

      const categoryType = getCategoryType(formData.product_type);
      const url = `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/categories?type=${categoryType}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Categories response:', data);
        console.log('Current formData.category:', formData.category);
        setCategories(data.data || []);
        // Only clear category and subcategory when product type changes if not in edit mode
        if (!isEdit) {
          updateFormData('category', '');
          updateFormData('subcategory', '');
        }
      } else {
        console.error('Failed to fetch categories:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubcategories = async (categoryId: string) => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/categories/${categoryId}/subcategories`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Subcategories response:', data);
        setSubcategories(data.data || []);
      } else {
        console.error('Failed to fetch subcategories:', response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Package className="h-5 w-5 text-blue-600" />
        <h2 className="text-lg font-semibold text-gray-900">Basic Product Information</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Product Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {formData.product_type === 'hotel_booking' ? 'Hotel Name *' : 
             formData.product_type === 'event_ticket' ? 'Event Name *' : 'Product Name *'}
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => updateFormData('name', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={formData.product_type === 'hotel_booking' ? 'Enter hotel name' : 
                        formData.product_type === 'event_ticket' ? 'Enter event name' : 'Enter product name'}
          />
        </div>

        {/* Product Slug */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {formData.product_type === 'hotel_booking' ? 'Hotel Slug' : 
             formData.product_type === 'event_ticket' ? 'Event Slug' : 'Product Slug'}
          </label>
          <input
            type="text"
            value={formData.slug || ''}
            onChange={(e) => updateFormData('slug', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={formData.product_type === 'hotel_booking' ? 'hotel-slug-url' : 
                        formData.product_type === 'event_ticket' ? 'event-slug-url' : 'product-slug-url'}
          />
          <p className="text-sm text-gray-500 mt-1">
            {formData.product_type === 'hotel_booking'
              ? 'URL-friendly version of the hotel name (auto-generated if empty)'
              : formData.product_type === 'event_ticket'
                ? 'URL-friendly version of the event name (auto-generated if empty)'
                : 'URL-friendly version of the product name (auto-generated if empty)'}
          </p>
        </div>

        {/* SKU */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            SKU (Stock Keeping Unit) {formData.product_type === 'hotel_booking' && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            value={formData.sku || ''}
            onChange={(e) => updateFormData('sku', e.target.value)}
            required={formData.product_type === 'hotel_booking'}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder={formData.product_type === 'hotel_booking' ? 'Enter unique SKU code (Required for hotels)' : 'Enter unique SKU code'}
          />
          <p className="text-sm text-gray-500 mt-1">
            {formData.product_type === 'hotel_booking' 
              ? 'Required: Unique identifier for hotel inventory management'
              : 'Unique identifier for inventory management'}
          </p>
        </div>

        {/* Brand */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {formData.product_type === 'event_ticket' ? 'Organizer' : 'Brand'}
          </label>
          <BrandSelector
            selectedBrand={selectedBrandId}
            onBrandChange={(brandId) => {
              setSelectedBrandId(brandId);
              if (brandId) {
                updateFormData('brand', brandId);
              }
            }}
            onCustomBrandChange={(brandName) => {
              setCustomBrandName(brandName);
              updateFormData('brand', brandName);
            }}
            customBrandValue={customBrandName}
            placeholder={formData.product_type === 'event_ticket' ? "Select or search organizers..." : "Select or search brands..."}
            allowCustom={true}
            className="w-full"
          />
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
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="out_of_stock">Out of Stock</option>
            <option value="sold_out">Sold Out</option>
            <option value="expired">Expired</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {formData.product_type === 'hotel_booking'
              ? 'Hotel Category *'
              : formData.product_type === 'event_ticket'
                ? 'Event Category *'
                : formData.product_type
                  ? `${formData.product_type.replace('_', ' ').toUpperCase()} Category *`
                  : 'Category *'}
          </label>
          <select
            value={formData.category}
            onChange={(e) => {
              updateFormData('category', e.target.value);
              updateFormData('subcategory', '');
            }}
            required
            disabled={loading || !formData.product_type}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">
              {!formData.product_type 
                ? 'Select product type first' 
                : loading 
                  ? `Loading ${formData.product_type === 'event_ticket' ? 'event' : formData.product_type.replace('_', ' ')} categories...` 
                  : categories.length === 0 
                    ? `No ${formData.product_type === 'event_ticket' ? 'event' : formData.product_type.replace('_', ' ')} categories available` 
                    : formData.product_type === 'hotel_booking'
                      ? 'Select Hotel Category'
                      : formData.product_type === 'event_ticket'
                        ? 'Select Event Category'
                        : `Select ${formData.product_type.replace('_', ' ')} Category`
              }
            </option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
          {!formData.product_type && (
            <p className="text-sm text-blue-500 mt-1">
              Please select a product type above to load relevant categories.
            </p>
          )}
          {formData.product_type && categories.length === 0 && !loading && (
            <p className="text-sm text-red-500 mt-1">
              {formData.product_type === 'hotel_booking'
                ? 'No categories found for hotel products. Please create categories first in the admin panel.'
                : formData.product_type === 'event_ticket'
                  ? 'No categories found for event products. Please create categories first in the admin panel.'
                  : `No categories found for ${formData.product_type.replace('_', ' ')} products. Please create categories first in the admin panel.`}
            </p>
          )}
        </div>

        {/* Subcategory */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {formData.product_type === 'hotel_booking' ? 'Hotel Subcategory *' : 
             formData.product_type === 'event_ticket' ? 'Event Subcategory *' : 'Subcategory *'}
          </label>
          <select
            value={formData.subcategory}
            onChange={(e) => updateFormData('subcategory', e.target.value)}
            required
            disabled={!formData.product_type || !formData.category || subcategories.length === 0}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">
              {!formData.product_type 
                ? 'Select product type first' 
                : !formData.category 
                  ? (formData.product_type === 'hotel_booking' ? 'Select a hotel category first' : 
                     formData.product_type === 'event_ticket' ? 'Select an event category first' : 'Select a category first') 
                  : subcategories.length === 0 
                    ? (formData.product_type === 'hotel_booking' ? 'No hotel subcategories available' : 
                       formData.product_type === 'event_ticket' ? 'No event subcategories available' : 'No subcategories available') 
                    : (formData.product_type === 'hotel_booking' ? 'Select Hotel Subcategory' : 
                       formData.product_type === 'event_ticket' ? 'Select Event Subcategory' : 'Select Subcategory')
              }
            </option>
            {subcategories.map((subcategory) => (
              <option key={subcategory._id} value={subcategory._id}>
                {subcategory.name}
              </option>
            ))}
          </select>
          {formData.category && subcategories.length === 0 && (
            <p className="text-sm text-red-500 mt-1">
              {formData.product_type === 'hotel_booking'
                ? 'No hotel subcategories found for this category. Please create hotel subcategories first in the admin panel.'
                : formData.product_type === 'event_ticket'
                  ? 'No event subcategories found for this category. Please create event subcategories first in the admin panel.'
                  : 'No subcategories found for this category. Please create subcategories first in the admin panel.'}
            </p>
          )}
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          {/* Switched from rich text editor to simple textarea */}
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {formData.product_type === 'hotel_booking' ? 'Hotel Description' : 
             formData.product_type === 'event_ticket' ? 'Event Description' : 'Description'}
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => updateFormData('description', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
            placeholder={formData.product_type === 'hotel_booking'
              ? 'Enter hotel description (minimum 10 characters)'
              : formData.product_type === 'event_ticket'
                ? 'Enter event description (minimum 10 characters)'
                : 'Enter product description (minimum 10 characters)'}
          />
        </div>
      </div>
    </div>
  );
} 