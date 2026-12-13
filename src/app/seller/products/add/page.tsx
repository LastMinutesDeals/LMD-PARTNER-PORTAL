// @ts-nocheck
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, RefreshCw } from 'lucide-react';
import BasicProductInfo from './components/BasicProductInfo';
import RetailProductFields from './components/RetailProductFields';
import MovieTicketFields from './components/MovieTicketFields';
import HotelBookingFields from './components/HotelBookingFields';
import BuffetTicketFields from './components/BuffetTicketFields';
import EventTicketFields from './components/EventTicketFields';
import ServiceFields from './components/ServiceFields';
import ProductImages from './components/ProductImages';
import ProductAttributes from './components/ProductAttributes';
import ProductSpecifications from './components/ProductSpecifications';
import ProductSettings from './components/ProductSettings';
import { normalizeQuillHtml } from '@/lib/utils';

interface ProductFormData {
  name: string;
  slug?: string;
  sku?: string;
  description: string;
  brand: string;
  category: string;
  subcategory: string;
  hsn_code?: string;
  movie_id?: string;
  product_type: 'retail' | 'movie_ticket' | 'hotel_booking' | 'buffet_ticket' | 'event_ticket' | 'service';
  status: string;
  images: Array<{ url: string; type?: 'image' | 'video'; is_primary: boolean; orientation?: 'horizontal' | 'vertical' | 'square' }>;
  attributes: Array<{ name: string; value: string }>;
  specifications: Array<{ name: string; value: string }>;
  tags: string[];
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
  type_specific: any;
  timing?: {
    start_date?: Date;
    end_date?: Date;
    daily_start_time?: string;
    daily_end_time?: string;
    timezone: string;
    is_recurring: boolean;
    recurring_pattern: string;
    excluded_dates: Date[];
    included_dates: Date[];
  };
  availability: Array<{
    date: Date;
    total_slots: number;
    booked_slots: number;
    is_available: boolean;
  }>;
}

export default function AddProductPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    slug: '',
    sku: '',
    description: '',
    brand: '',
    category: '',
    subcategory: '',
    hsn_code: '',
    movie_id: '',
    product_type: 'hotel_booking',
    status: 'draft',
    images: [],
    attributes: [],
    specifications: [],
    tags: [],
    warranty: '',
    return_policy: {
      allowed: true,
      days: 7,
      conditions: []
    },
    is_featured: false,
    is_best_seller: false,
    is_new_arrival: false,
    is_popular: false,
    is_trending: false,
    is_recommended: false,
    seo: {
      title: '',
      description: '',
      keywords: []
    },
    type_specific: {},
    timing: {
      timezone: 'UTC',
      is_recurring: false,
      recurring_pattern: 'daily',
      excluded_dates: [],
      included_dates: []
    },
    availability: []
  });

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const updateFormData = (field: keyof ProductFormData, value: any) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      
      // Auto-generate slug when name changes
      if (field === 'name' && value) {
        newData.slug = generateSlug(value);
      }
      
      return newData;
    });
  };

  const updateNestedField = (field: string, nestedField: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field as keyof ProductFormData],
        [nestedField]: value
      }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('admin_token');
      
      // Determine the correct API endpoint based on product type
      let apiEndpoint = `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products`;
      
      if (formData.product_type === 'hotel_booking') {
        apiEndpoint = `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/hotels`;
      }

      // For hotel products, ensure SKU is present before preparing data
      let finalSku = formData.sku;
      if (formData.product_type === 'hotel_booking') {
        if (!finalSku || finalSku.trim() === '') {
          finalSku = 'HOTEL-' + Date.now();
          console.log('Auto-generated SKU for new hotel:', finalSku);
        }
      }

      // Clean up the data before sending to prevent validation errors
      let submitData = { ...formData, sku: finalSku };

      // Normalize rich-text descriptions (remove double <p> wrappers, strip inline styles from Quill)
      if (submitData.description) {
        submitData.description = normalizeQuillHtml(submitData.description);
      }
      if (submitData.product_type === 'hotel_booking' && submitData.type_specific?.hotel?.description) {
        submitData.type_specific.hotel.description = normalizeQuillHtml(submitData.type_specific.hotel.description);
      }

      // Clean up type_specific data based on product type
      if (submitData.type_specific) {
        // Remove hotel-specific data for non-hotel products
        if (submitData.product_type !== 'hotel_booking' && submitData.type_specific.hotel) {
          delete submitData.type_specific.hotel;
        }
        
        // Remove movie-specific data for non-movie products
        if (submitData.product_type !== 'movie_ticket' && submitData.type_specific.movie) {
          delete submitData.type_specific.movie;
        }
        
        // Remove buffet-specific data for non-buffet products
        if (submitData.product_type !== 'buffet_ticket' && submitData.type_specific.buffet) {
          delete submitData.type_specific.buffet;
        }
        
        // Remove event-specific data for non-event products
        if (submitData.product_type !== 'event_ticket' && submitData.type_specific.event) {
          delete submitData.type_specific.event;
        }
        
        // Remove service-specific data for non-service products
        if (submitData.product_type !== 'service' && submitData.type_specific.service) {
          delete submitData.type_specific.service;
        }
      }

      // Remove warranty for buffet products
      if (submitData.product_type === 'buffet_ticket') {
        delete submitData.warranty;
      }

      // Handle movie_id - only include for movie_ticket products, remove for others
      if (submitData.product_type !== 'movie_ticket') {
        delete submitData.movie_id;
      } else if (!submitData.movie_id || submitData.movie_id.trim() === '') {
        // For movie_ticket products, movie_id is required
        throw new Error('Movie ID is required for movie ticket products');
      }

      // Fix validation issues
      // 1. Handle empty brand - make it optional
      if (!submitData.brand || submitData.brand.trim() === '') {
        delete submitData.brand;
      }

      // 2. Handle empty HSN code - make it optional
      if (!submitData.hsn_code || submitData.hsn_code.trim() === '') {
        delete submitData.hsn_code;
      }

      // 3. Handle empty SKU - for hotel products, SKU is required; for others it's optional
      if (submitData.product_type === 'hotel_booking') {
        // For hotel products, ensure SKU is ALWAYS present (should already be set above)
        if (!submitData.sku || submitData.sku.trim() === '') {
          submitData.sku = 'HOTEL-AUTO-' + Date.now(); // Fallback auto-generate SKU
          console.warn('SKU was empty for hotel product, auto-generated:', submitData.sku);
        }
      } else {
        // For non-hotel products, make SKU optional
        if (!submitData.sku || submitData.sku.trim() === '') {
          delete submitData.sku;
        }
      }

      // 4. Fix age_restriction for event products - convert to object format
      if (submitData.product_type === 'event_ticket' && submitData.type_specific?.event?.age_restriction) {
        const ageRestriction = submitData.type_specific.event.age_restriction;
        // If it's a string like "18+", extract the number and create object
        if (typeof ageRestriction === 'string') {
          const match = ageRestriction.match(/(\d+)/);
          if (match) {
            const minAge = parseInt(match[1], 10);
            submitData.type_specific.event.age_restriction = {
              min_age: minAge,
              max_age: null // No max age specified
            };
          } else {
            // If no number found, remove the field
            delete submitData.type_specific.event.age_restriction;
          }
        } else if (typeof ageRestriction === 'number') {
          // If it's already a number, convert to object format
          submitData.type_specific.event.age_restriction = {
            min_age: ageRestriction,
            max_age: null
          };
        }
      }

      // Debug: Log the data being sent
      console.log('Product data being sent to API:', submitData);
      console.log('HSN Code being sent:', submitData.hsn_code);
      if (submitData.product_type === 'event_ticket') {
        console.log('Event type_specific being sent:', submitData.type_specific?.event);
        console.log('Event venue being sent:', submitData.type_specific?.event?.venue);
        console.log('Event duration being sent:', submitData.type_specific?.event?.duration);
        console.log('Event capacity being sent:', submitData.type_specific?.event?.capacity);
      }
      console.log('New flags being sent:', {
        is_popular: submitData.is_popular,
        is_trending: submitData.is_trending,
        is_recommended: submitData.is_recommended
      });

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      if (response.ok) {
        setSuccess('Product created successfully!');
        setTimeout(() => {
          router.push('/seller/products');
        }, 2000);
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create product');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderProductTypeFields = () => {
    switch (formData.product_type) {
      case 'retail':
        return (
          <RetailProductFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
          />
        );
      case 'movie_ticket':
        return (
          <MovieTicketFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
            movieId={formData.movie_id}
            updateMovieId={(movieId) => updateFormData('movie_id', movieId)}
          />
        );
      case 'hotel_booking':
        return (
          <HotelBookingFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
          />
        );
      case 'buffet_ticket':
        return (
          <BuffetTicketFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
          />
        );
      case 'event_ticket':
        return (
          <EventTicketFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
            timing={formData.timing}
            updateTiming={(data) => updateFormData('timing', data)}
          />
        );
      case 'service':
        return (
          <ServiceFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">
            {formData.product_type === 'event_ticket' ? 'Add New Event' : 'Add New Product'}
          </h1>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Product Type Selection - Compact Dropdown */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {formData.product_type === 'event_ticket' ? 'Event Type' : 'Product Type'}
            </h2>
            <p className="text-sm text-gray-600">
              {formData.product_type === 'event_ticket' 
                ? 'Select the type of event you want to create' 
                : 'Select the type of product you want to create'}
            </p>
          </div>
          <div className="max-w-md">
            <select
              value={formData.product_type}
              onChange={(e) => updateFormData('product_type', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="hotel_booking">Hotel Booking</option>
            </select>
          </div>
        </div>

        {/* Basic Product Information */}
        <BasicProductInfo
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
        />

        {/* Product Type Specific Fields */}
        {renderProductTypeFields()}

        {/* Product Images */}
        <ProductImages
          images={formData.images}
          onImagesChange={(images) => updateFormData('images', images)}
        />

        {/* Product Attributes */}
        <ProductAttributes
          attributes={formData.attributes}
          onAttributesChange={(attributes) => updateFormData('attributes', attributes)}
        />

        {/* Product Specifications */}
        <ProductSpecifications
          specifications={formData.specifications}
          onSpecificationsChange={(specifications) => updateFormData('specifications', specifications)}
        />

        {/* Product Settings */}
        <ProductSettings
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
        />

        {/* Submit Button */}
        <div className="flex justify-end gap-4 pt-6 border-t">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                {formData.product_type === 'event_ticket' ? 'Creating Event...' : 'Creating...'}
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {formData.product_type === 'event_ticket' ? 'Create Event' : 'Create Product'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
} 