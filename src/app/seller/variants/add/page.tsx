'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, RefreshCw } from 'lucide-react';
import BasicVariantInfo from './components/BasicVariantInfo';
import VariantPricing from './components/VariantPricing';
import VariantStock from './components/VariantStock';
import VariantAttributes from './components/VariantAttributes';
import VariantImages from './components/VariantImages';
import VariantDimensions from './components/VariantDimensions';
import VariantShipping from './components/VariantShipping';
import VariantTimeSlot from './components/VariantTimeSlot';
import VariantCancellation from './components/VariantCancellation';
import RetailVariantFields from './components/RetailVariantFields';
import MovieTicketVariantFields from './components/MovieTicketVariantFields';
import HotelBookingVariantFields from './components/HotelBookingVariantFields';
import BuffetTicketVariantFields from './components/BuffetTicketVariantFields';
import EventTicketVariantFields from './components/EventTicketVariantFields';
import ServiceVariantFields from './components/ServiceVariantFields';
import VariantDealSettings from './components/VariantDealSettings';

interface Product {
  _id: string;
  name: string;
  product_type: string;
  category: {
    _id: string;
    name: string;
    taxPercentage: number;
  };
  subcategory: {
    _id: string;
    name: string;
  };
}

interface VariantFormData {
  sku: string;
  variant_name: string;
  description?: string;
  attributes: Array<{ name: string; value: string }>;
  price: {
    base_price: number;
    sale_price: number;
    discount_percentage: number;
    // Tax-inclusive pricing fields
    is_tax_inclusive?: boolean;
    tax_exclusive_price?: number;
    tax_inclusive_price?: number;
    tax_amount?: number;
    tax_percentage?: number;
  };
  stock: {
    quantity: number;
    low_stock_threshold: number;
    reserved_quantity: number;
  };
  status: 'active' | 'inactive' | 'out_of_stock' | 'sold_out' | 'expired';
  images: Array<{ url: string; is_primary: boolean }>;
  hsn_code?: string;
  dimensions: {
    length?: number;
    width?: number;
    height?: number;
    weight?: number;
    unit: 'cm' | 'inch' | 'kg' | 'g' | 'lb';
  };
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
  barcode?: string;
  time_slot?: {
    date?: Date;
    start_time?: string;
    end_time?: string;
    is_available: boolean;
    max_capacity?: number;
    current_bookings: number;
  };
  cancellation_policy: {
    allowed: boolean;
    refund_percentage: number;
    cancellation_window: number;
  };
  deal_info: {
    is_deal: boolean;
    deal_start_date?: Date;
    deal_end_date?: Date;
    deal_quantity?: number;
    deal_sold: number;
    deal_type: string;
    deal_title?: string;
    deal_description?: string;
    max_purchase_per_user: number;
    deal_discount_percentage?: number;
    original_sale_price?: number | null;
    original_discount_percentage?: number | null;
  };
  enquiry_pricing: {
    enabled: boolean;
    public_label: string;
  };
  type_specific: any;
}

export default function AddVariantPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get('productId');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [product, setProduct] = useState<Product | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<VariantFormData>({
    sku: '',
    variant_name: '',
    description: '',
    attributes: [{ name: '', value: '' }],
    price: {
      base_price: 0,
      sale_price: 0,
      discount_percentage: 0,
      // Tax-inclusive pricing fields
      is_tax_inclusive: true,
      tax_exclusive_price: 0,
      tax_inclusive_price: 0,
      tax_amount: 0,
      tax_percentage: 18, // Default tax percentage
    },
    stock: {
      quantity: 0,
      low_stock_threshold: 10,
      reserved_quantity: 0,
    },
    status: 'active',
    images: [],
    hsn_code: '',
    dimensions: {
      unit: 'cm',
    },
    shipping: {
      dimensions: {},
      is_free_shipping: false,
      shipping_class: 'standard',
    },
    barcode: '',
    cancellation_policy: {
      allowed: true,
      refund_percentage: 100,
      cancellation_window: 24,
    },
    deal_info: {
      is_deal: false,
      deal_sold: 0,
      deal_type: 'limited_time',
      max_purchase_per_user: 1,
    },
    enquiry_pricing: {
      enabled: false,
      public_label: 'Price on request',
    },
    type_specific: {},
  });

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProduct(data.data);
        // Set default variant name based on product name
        setFormData(prev => ({
          ...prev,
          variant_name: data.data.name,
        }));
      } else {
        setError('Failed to fetch product details');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      setError('Failed to fetch product details');
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: keyof VariantFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const updateNestedField = (field: string, nestedField: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: {
        ...prev[field as keyof VariantFormData],
        [nestedField]: value
      }
    }));
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Required field validations
    if (!formData.sku.trim()) {
      errors.sku = 'SKU is required';
    }
    if (!formData.variant_name.trim()) {
      errors.variant_name = 'Variant name is required';
    }
    if (!formData.price.base_price || formData.price.base_price <= 0) {
      errors.base_price = 'Base price must be greater than 0';
    }
    if (formData.stock.quantity < 0) {
      errors.quantity = 'Stock quantity cannot be negative';
    }

    // Deal validation
    if (formData.deal_info.is_deal) {
      if (formData.deal_info.deal_start_date && formData.deal_info.deal_end_date) {
        if (new Date(formData.deal_info.deal_start_date) >= new Date(formData.deal_info.deal_end_date)) {
          errors.deal_dates = 'Deal end date must be after start date';
        }
      }
      if (formData.deal_info.deal_quantity && formData.deal_info.deal_quantity <= 0) {
        errors.deal_quantity = 'Deal quantity must be greater than 0';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      setError('Product ID is required');
      return;
    }

    // Validate form before submission
    if (!validateForm()) {
      setError('Please fix the validation errors below');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');
    setFieldErrors({});

    try {
      const token = localStorage.getItem('admin_token');
      
      // Prepare the data to be sent
      let submitData = {
        product_id: productId,
        ...formData,
      };

      // Ensure price object is properly structured with sale_price
      // Always explicitly set sale_price and discount_percentage, even if 0
      if (!submitData.price) {
        submitData.price = {
          base_price: formData.price?.base_price ?? 0,
          sale_price: formData.price?.sale_price ?? 0,
          discount_percentage: formData.price?.discount_percentage ?? 0,
        };
      }
      
      // Preserve original sale_price from formData (including 0)
      // Use nullish coalescing to preserve 0 values
      const originalSalePrice = formData.price?.sale_price ?? null;
      const originalDiscountPercentage = formData.price?.discount_percentage ?? null;

      // Calculate sale price from deal discount if deal is active
      if (submitData.deal_info?.is_deal && 
          submitData.deal_info?.deal_discount_percentage && 
          submitData.deal_info.deal_discount_percentage > 0 &&
          submitData.price?.base_price > 0) {
        // Store original sale price before applying deal (if there was a sale price set)
        // Use nullish coalescing to preserve 0 values
        if (originalSalePrice !== null && originalSalePrice !== undefined && originalSalePrice > 0) {
          submitData.deal_info.original_sale_price = originalSalePrice;
          submitData.deal_info.original_discount_percentage = originalDiscountPercentage;
        } else {
          // No existing sale price, set to null
          submitData.deal_info.original_sale_price = null;
          submitData.deal_info.original_discount_percentage = null;
        }
        
        const discountAmount = (submitData.price.base_price * submitData.deal_info.deal_discount_percentage) / 100;
        submitData.price.sale_price = Math.round(Math.max(0, submitData.price.base_price - discountAmount));
        submitData.price.discount_percentage = Math.round(submitData.deal_info.deal_discount_percentage);
      } else {
        // No deal active - preserve the original sale_price (including 0)
        if (originalSalePrice !== null && originalSalePrice !== undefined) {
          submitData.price.sale_price = originalSalePrice;
          submitData.price.discount_percentage = originalDiscountPercentage ?? 0;
          
          // If original_sale_price is null/undefined or 0, set it to current sale_price
          // This ensures we have a reference point for when deals are activated
          if (submitData.deal_info.original_sale_price === null || 
              submitData.deal_info.original_sale_price === undefined ||
              submitData.deal_info.original_sale_price === 0) {
            submitData.deal_info.original_sale_price = originalSalePrice;
            submitData.deal_info.original_discount_percentage = originalDiscountPercentage ?? null;
          }
        } else {
          // If no sale_price was set, explicitly set to 0
          submitData.price.sale_price = 0;
          submitData.price.discount_percentage = 0;
          // Also set original_sale_price to 0
          submitData.deal_info.original_sale_price = 0;
          submitData.deal_info.original_discount_percentage = 0;
        }
      }

      // For hotel variants, map description to type_specific.hotel.description
      if (product?.product_type === 'hotel_booking') {
        if (!submitData.type_specific) {
          submitData.type_specific = {};
        }
        if (!submitData.type_specific.hotel) {
          submitData.type_specific.hotel = {};
        }
        // Use description from formData.description if available, otherwise use type_specific.hotel.description
        submitData.type_specific.hotel.description = formData.description || submitData.type_specific.hotel.description || '';
      }

      // Debug: Log the data being sent
      console.log('Variant data being sent to API:', submitData);
      console.log('HSN Code being sent:', submitData.hsn_code);
      console.log('Deal info being sent:', submitData.deal_info);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}/variants`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      if (response.ok) {
        setSuccess('Variant created successfully!');
        setTimeout(() => {
          router.back();
        }, 2000);
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create variant');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderProductTypeFields = () => {
    if (!product) return null;

    switch (product.product_type) {
      case 'retail':
        return (
          <RetailVariantFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
          />
        );
      case 'movie_ticket':
        return (
          <MovieTicketVariantFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
          />
        );
      case 'hotel_booking':
        return (
          <HotelBookingVariantFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
            description={formData.description}
            updateDescription={(description) => updateFormData('description', description)}
          />
        );
      case 'buffet_ticket':
        return (
          <BuffetTicketVariantFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
          />
        );
      case 'event_ticket':
        return (
          <EventTicketVariantFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
            timeSlot={formData.time_slot}
            updateTimeSlot={(data) => updateFormData('time_slot', data)}
          />
        );
      case 'service':
        return (
          <ServiceVariantFields
            typeSpecific={formData.type_specific}
            updateTypeSpecific={(data) => updateFormData('type_specific', data)}
          />
        );
      default:
        return null;
    }
  };

  if (loading && !product) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="flex items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2">Loading product details...</span>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="text-center">
          <p className="text-red-600">Product not found</p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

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
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Add Variant</h1>
            <p className="text-sm text-gray-600">
              Product: {product.name} ({product.product_type.replace('_', ' ')})
            </p>
          </div>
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
        {/* Basic Variant Information */}
        <BasicVariantInfo
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
          fieldErrors={fieldErrors}
        />

        {/* Variant Pricing */}
        <VariantPricing
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
          categoryTaxPercentage={product?.category?.taxPercentage || 18}
        />

        {/* Variant Stock */}
        <VariantStock
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
        />

        {/* Variant Attributes */}
        <VariantAttributes
          formData={formData}
          updateFormData={updateFormData}
        />

        {/* Product Type Specific Fields */}
        {renderProductTypeFields()}

        {/* Variant Images */}
        <VariantImages
          formData={formData}
          updateFormData={updateFormData}
          productId={productId!}
        />

        {/* Variant Dimensions */}
        <VariantDimensions
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
        />

        {/* Variant Shipping */}
        <VariantShipping
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
        />

        {/* Time Slot (for time-based products) */}
        {['movie_ticket', 'hotel_booking', 'buffet_ticket', 'event_ticket', 'service'].includes(product.product_type) && (
          <VariantTimeSlot
            formData={formData}
            updateFormData={updateFormData}
            updateNestedField={updateNestedField}
          />
        )}

        {/* Cancellation Policy */}
        <VariantCancellation
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
        />

        {/* Deal Settings */}
        <VariantDealSettings
          dealInfo={formData.deal_info}
          updateDealInfo={(info) => updateFormData('deal_info', info)}
          productType={product.product_type}
          basePrice={formData.price.base_price}
          productName={product.name}
          productImage={formData.images.find(img => img.is_primary)?.url}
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
                Creating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Create Variant
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
} 