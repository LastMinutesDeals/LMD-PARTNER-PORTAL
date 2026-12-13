'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { ArrowLeft, Save, RefreshCw } from 'lucide-react';
import BasicVariantInfo from '../../add/components/BasicVariantInfo';
import VariantPricing from '../../add/components/VariantPricing';
import VariantStock from '../../add/components/VariantStock';
import VariantAttributes from '../../add/components/VariantAttributes';
import VariantImages from '../../add/components/VariantImages';
import VariantDimensions from '../../add/components/VariantDimensions';
import VariantShipping from '../../add/components/VariantShipping';
import VariantTimeSlot from '../../add/components/VariantTimeSlot';
import VariantCancellation from '../../add/components/VariantCancellation';
import RetailVariantFields from '../../add/components/RetailVariantFields';
import MovieTicketVariantFields from '../../add/components/MovieTicketVariantFields';
import HotelBookingVariantFields from '../../add/components/HotelBookingVariantFields';
import BuffetTicketVariantFields from '../../add/components/BuffetTicketVariantFields';
import EventTicketVariantFields from '../../add/components/EventTicketVariantFields';
import ServiceVariantFields from '../../add/components/ServiceVariantFields';
import VariantDealSettings from '../../add/components/VariantDealSettings';
import { stripHtmlToText } from '@/lib/utils';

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
  description?: string; // Add description field for variants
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

export default function EditVariantPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const variantId = params.variantId as string;
  const productId = searchParams.get('productId');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [product, setProduct] = useState<Product | null>(null);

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

  // Debug logging for form data changes
  console.log('EditVariantPage - Current formData:', {
    deal_info: formData.deal_info,
    is_deal: formData.deal_info?.is_deal,
    deal_start_date: formData.deal_info?.deal_start_date,
    deal_end_date: formData.deal_info?.deal_end_date
  });

  useEffect(() => {
    if (variantId && productId) {
      fetchVariant();
      fetchProduct();
    }
  }, [variantId, productId]);

  const formatDateTimeForInput = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      // Check if the date is valid
      if (isNaN(date.getTime())) {
        console.warn('Invalid date string:', dateString);
        return '';
      }
      // Format: YYYY-MM-DDTHH:MM
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };

  const fetchProduct = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setProduct(data.data);
      } else {
        console.error('Failed to fetch product details');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    }
  };

  const fetchVariant = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('admin_token');

      const apiUrl = `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}/variants/${variantId}`;

      const res = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Failed to fetch variant: ${res.status} ${errorText}`);
      }

      const responseData = await res.json();
      const data = responseData.data;

      if (!data) {
        throw new Error('No variant data received');
      }

      // Transform the data to match our form structure
      const rawDescription = data.type_specific?.hotel?.description || data.product_id?.description || '';
      const transformedData = {
        sku: data.sku || '',
        variant_name: data.variant_name || '',
        description: stripHtmlToText(rawDescription),
        attributes: data.attributes && data.attributes.length > 0 ? data.attributes : [{ name: '', value: '' }],
        price: {
          base_price: data.price?.base_price || 0,
          sale_price: data.price?.sale_price,
          discount_percentage: data.price?.discount_percentage,
        },
        stock: {
          quantity: data.stock?.quantity || 0,
          low_stock_threshold: data.stock?.low_stock_threshold || 10,
          reserved_quantity: data.stock?.reserved_quantity || 0,
        },
        status: data.status || 'active',
        images: data.images && data.images.length > 0 ? data.images : [],
        dimensions: {
          length: data.dimensions?.length,
          width: data.dimensions?.width,
          height: data.dimensions?.height,
          weight: data.dimensions?.weight,
          unit: data.dimensions?.unit || 'cm',
        },
        shipping: {
          weight: data.shipping?.weight,
          dimensions: {
            length: data.shipping?.dimensions?.length,
            width: data.shipping?.dimensions?.width,
            height: data.shipping?.dimensions?.height,
          },
          is_free_shipping: data.shipping?.is_free_shipping || false,
          shipping_class: data.shipping?.shipping_class || 'standard',
        },
        barcode: data.barcode,
        time_slot: data.time_slot ? {
          date: data.time_slot.date ? new Date(data.time_slot.date) : undefined,
          start_time: data.time_slot.start_time,
          end_time: data.time_slot.end_time,
          is_available: data.time_slot.is_available ?? true,
          max_capacity: data.time_slot.max_capacity,
          current_bookings: data.time_slot.current_bookings || 0,
        } : undefined,
        cancellation_policy: {
          allowed: data.cancellation_policy?.allowed ?? true,
          refund_percentage: data.cancellation_policy?.refund_percentage || 100,
          cancellation_window: data.cancellation_policy?.cancellation_window || 24,
        },
        deal_info: data.deal_info ? {
          is_deal: data.deal_info.is_deal || false,
          deal_start_date: data.deal_info.deal_start_date ? new Date(data.deal_info.deal_start_date) : undefined,
          deal_end_date: data.deal_info.deal_end_date ? new Date(data.deal_info.deal_end_date) : undefined,
          deal_quantity: data.deal_info.deal_quantity,
          deal_sold: data.deal_info.deal_sold || 0,
          deal_type: data.deal_info.deal_type || 'limited_time',
          deal_title: data.deal_info.deal_title,
          deal_description: data.deal_info.deal_description,
          max_purchase_per_user: data.deal_info.max_purchase_per_user || 1,
          // Calculate deal_discount_percentage from sale_price if not provided
          deal_discount_percentage: data.deal_info.deal_discount_percentage ||
            (data.price?.base_price && data.price?.sale_price && data.price.base_price > 0
              ? Math.round(((data.price.base_price - data.price.sale_price) / data.price.base_price) * 100)
              : undefined),
          // Preserve original sale price fields for restoration after deal expires
          original_sale_price: data.deal_info.original_sale_price !== undefined ? data.deal_info.original_sale_price : null,
          original_discount_percentage: data.deal_info.original_discount_percentage !== undefined ? data.deal_info.original_discount_percentage : null,
        } : {
          is_deal: false,
          deal_sold: 0,
          deal_type: 'limited_time',
          max_purchase_per_user: 1,
        },
        enquiry_pricing: {
          enabled: false,
          public_label: 'Price on request',
          ...(data.enquiry_pricing || {}),
        },
        type_specific: {
          ...data.type_specific,
          // Only include hotel-specific data if this is a hotel booking product
          ...(data.type_specific?.hotel && {
            hotel: {
              ...data.type_specific.hotel,
              // Map hotel variant fields from the variant data
              room_type: data.type_specific?.hotel?.room_type || data.type_specific?.hotel?.bed_type || '',
              bed_type: data.type_specific?.hotel?.bed_type || '',
              max_occupancy: data.type_specific?.hotel?.max_occupancy || 1,
              area_sq_ft: data.type_specific?.hotel?.area_sq_ft || 0,
              room_number: data.type_specific?.hotel?.room_number || '',
              floor: data.type_specific?.hotel?.floor || 1,
              view_type: data.type_specific?.hotel?.view_type || '',
              room_amenities: data.type_specific?.hotel?.room_amenities || [],
              // Get description from variant level first, then fallback to product level (plain text for textarea)
              description: stripHtmlToText(rawDescription),
              base_price_per_night: data.type_specific?.hotel?.base_price_per_night || data.price?.base_price || 0,
              is_active: data.type_specific?.hotel?.is_active !== false,
              day_pricing: data.type_specific?.hotel?.day_pricing || {},
              availability_calendar: data.type_specific?.hotel?.availability_calendar || []
            }
          }),
          // Preserve event-specific data for event ticket products
          ...(data.type_specific?.event && {
            event: {
              ...data.type_specific.event
            }
          }),
          // Preserve movie-specific data for movie ticket products
          ...(data.type_specific?.movie && {
            movie: {
              ...data.type_specific.movie
            }
          }),
          // Preserve buffet-specific data for buffet ticket products
          ...(data.type_specific?.buffet && {
            buffet: {
              ...data.type_specific.buffet
            }
          }),
          // Preserve service-specific data for service products
          ...(data.type_specific?.service && {
            service: {
              ...data.type_specific.service
            }
          })
        },
      };

      console.log('Original deal_info:', data.deal_info);
      console.log('Transformed deal_info:', transformedData.deal_info);
      console.log('Date formatting debug:', {
        original_start_date: data.deal_info?.deal_start_date,
        transformed_start_date: transformedData.deal_info?.deal_start_date,
        original_end_date: data.deal_info?.deal_end_date,
        transformed_end_date: transformedData.deal_info?.deal_end_date
      });
      console.log('Product description:', data.product_id?.description);
      console.log('Final hotel description:', transformedData.type_specific?.hotel?.description);
      console.log('Original type_specific data:', data.type_specific);
      console.log('Transformed type_specific data:', transformedData.type_specific);
      console.log('Event data:', transformedData.type_specific?.event);

      setFormData(transformedData);
    } catch (err: any) {
      console.error('Error fetching variant:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: keyof VariantFormData, value: any) => {
    console.log('updateFormData called:', { field, value });
    setFormData(prev => {
      const newData = {
        ...prev,
        [field]: value
      };
      console.log('Form data updated:', { field, newValue: newData[field] });
      return newData;
    });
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      setError('Product ID is required');
      return;
    }
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('admin_token');

      // Prepare the data to be sent
      let submitData = {
        ...formData,
        price: { ...formData.price },
        stock: { ...formData.stock },
        dimensions: { ...formData.dimensions },
        shipping: {
          ...formData.shipping,
          dimensions: { ...formData.shipping.dimensions },
        },
        cancellation_policy: { ...formData.cancellation_policy },
        deal_info: { ...formData.deal_info },
        enquiry_pricing: { ...formData.enquiry_pricing },
        type_specific: { ...formData.type_specific },
      };

      // Ensure price object is properly structured
      if (!submitData.price) {
        submitData.price = {
          base_price: formData.price?.base_price ?? 0,
          sale_price: formData.price?.sale_price ?? 0,
          discount_percentage: formData.price?.discount_percentage ?? 0,
        };
      }

      // Get current sale_price from formData (preserving 0 values)
      // Use nullish coalescing to distinguish between 0 and undefined/null
      const currentSalePrice = formData.price?.sale_price;
      const currentDiscountPercentage = formData.price?.discount_percentage;

      // Calculate sale price from deal discount if deal is active
      if (submitData.deal_info?.is_deal &&
        submitData.deal_info?.deal_discount_percentage &&
        submitData.deal_info.deal_discount_percentage > 0 &&
        submitData.price?.base_price > 0) {
        // Preserve original_sale_price if not already set (when first creating a deal)
        if (submitData.deal_info.original_sale_price === undefined || submitData.deal_info.original_sale_price === null) {
          // Store current sale_price as original before applying deal
          // Preserve 0 values by checking !== undefined instead of truthy
          if (currentSalePrice !== undefined && currentSalePrice !== null) {
            submitData.deal_info.original_sale_price = currentSalePrice;
            submitData.deal_info.original_discount_percentage = currentDiscountPercentage ?? null;
          } else {
            submitData.deal_info.original_sale_price = null;
            submitData.deal_info.original_discount_percentage = null;
          }
        }

        // Calculate and set sale_price from deal discount
        const discountAmount = (submitData.price.base_price * submitData.deal_info.deal_discount_percentage) / 100;
        submitData.price.sale_price = Math.round(Math.max(0, submitData.price.base_price - discountAmount));
        submitData.price.discount_percentage = Math.round(submitData.deal_info.deal_discount_percentage);
      } else {
        // No deal active - use sale_price from formData (including 0)
        // Explicitly set to ensure it's included in the payload even if 0
        if (currentSalePrice !== undefined && currentSalePrice !== null) {
          submitData.price.sale_price = currentSalePrice;
          submitData.price.discount_percentage = currentDiscountPercentage ?? 0;

          // If original_sale_price is null/undefined or 0, set it to current sale_price
          // This ensures we have a reference point for when deals are activated
          if (submitData.deal_info.original_sale_price === null ||
            submitData.deal_info.original_sale_price === undefined ||
            submitData.deal_info.original_sale_price === 0) {
            submitData.deal_info.original_sale_price = currentSalePrice;
            submitData.deal_info.original_discount_percentage = currentDiscountPercentage ?? null;
          }
        } else if (submitData.deal_info?.original_sale_price !== null &&
          submitData.deal_info?.original_sale_price !== undefined) {
          // No sale_price in formData, restore from original_sale_price
          submitData.price.sale_price = submitData.deal_info.original_sale_price;
          submitData.price.discount_percentage = submitData.deal_info.original_discount_percentage ?? 0;
        } else {
          // Default to 0 if nothing is set
          submitData.price.sale_price = 0;
          submitData.price.discount_percentage = 0;
          // Also set original_sale_price to 0
          submitData.deal_info.original_sale_price = 0;
          submitData.deal_info.original_discount_percentage = 0;
        }
      }

      // Clean up type_specific data based on product type
      if (submitData.type_specific) {
        // Remove hotel-specific data for non-hotel products
        if (product?.product_type !== 'hotel_booking' && submitData.type_specific.hotel) {
          delete submitData.type_specific.hotel;
        }

        // Remove movie-specific data for non-movie products
        if (product?.product_type !== 'movie_ticket' && submitData.type_specific.movie) {
          delete submitData.type_specific.movie;
        }

        // Remove buffet-specific data for non-buffet products
        if (product?.product_type !== 'buffet_ticket' && submitData.type_specific.buffet) {
          delete submitData.type_specific.buffet;
        }

        // Remove event-specific data for non-event products
        if (product?.product_type !== 'event_ticket' && submitData.type_specific.event) {
          delete submitData.type_specific.event;
        }

        // Remove service-specific data for non-service products
        if (product?.product_type !== 'service' && submitData.type_specific.service) {
          delete submitData.type_specific.service;
        }
      }

      // For hotel variants, ensure proper data structure
      if (product?.product_type === 'hotel_booking' && formData.type_specific?.hotel) {
        const hotelData = formData.type_specific.hotel;

        // Update the hotel base_price_per_night from the main price if it's been updated
        if (submitData.price.base_price && submitData.price.base_price !== hotelData.base_price_per_night) {
          submitData.type_specific.hotel.base_price_per_night = submitData.price.base_price;
        }

        // Ensure variant name is set from room type if not provided
        if (!submitData.variant_name && hotelData.room_type) {
          submitData.variant_name = hotelData.room_type;
        }

        // Update description in type_specific.hotel.description
        if (formData.description) {
          submitData.type_specific.hotel.description = formData.description;
        }

        // Update attributes based on hotel data
        const hotelAttributes = [];
        if (hotelData.bed_type) hotelAttributes.push({ name: 'Bed Type', value: hotelData.bed_type });
        if (hotelData.max_occupancy) hotelAttributes.push({ name: 'Max Occupancy', value: hotelData.max_occupancy.toString() });
        if (hotelData.area_sq_ft) hotelAttributes.push({ name: 'Area', value: `${hotelData.area_sq_ft} sq ft` });
        if (hotelData.view_type) hotelAttributes.push({ name: 'View', value: hotelData.view_type });

        if (hotelAttributes.length > 0) {
          submitData.attributes = hotelAttributes;
        }
      }

      // Use hotel-specific endpoint for hotel variants
      const endpoint = product?.product_type === 'hotel_booking'
        ? `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/hotels/${productId}/variants/${variantId}`
        : `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}/variants/${variantId}`;

      // Debug: Log the data being sent
      console.log('Submitting data:', submitData);
      console.log('Hotel description being sent:', submitData.type_specific?.hotel?.description);
      console.log('Full type_specific data:', submitData.type_specific);
      console.log('Full hotel data:', submitData.type_specific?.hotel);
      console.log('Event data being sent:', submitData.type_specific?.event);

      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });

      if (res.ok) {
        setSuccess('Variant updated successfully!');
        setTimeout(() => {
          router.back();
        }, 2000);
      } else {
        const data = await res.json();
        throw new Error(data.message || 'Failed to update variant');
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
          <span className="ml-2">Loading variant details...</span>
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-start sm:items-center gap-3 sm:gap-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mt-1 sm:mt-0"
          >
            <ArrowLeft className="h-5 w-5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">Edit Variant</h1>
            <p className="text-xs sm:text-sm text-gray-600 break-words line-clamp-2">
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
        />

        {/* Variant Pricing */}
        <VariantPricing
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
          categoryTaxPercentage={product?.category?.taxPercentage || 18}
        />

        {product.product_type === 'hotel_booking' ? (
          <>
            {/* Hotel-specific fields only */}
            {renderProductTypeFields()}

            {/* Stock Management for hotels */}
            <VariantStock
              formData={formData}
              updateFormData={updateFormData}
              updateNestedField={updateNestedField}
            />

            {/* Variant Images */}
            <VariantImages
              formData={formData}
              updateFormData={updateFormData}
              productId={productId!}
            />

            {/* Time Slot for hotels */}
            <VariantTimeSlot
              formData={formData}
              updateFormData={updateFormData}
              updateNestedField={updateNestedField}
            />

            <VariantAttributes
              formData={formData}
              updateFormData={updateFormData}
            />

            {/* Cancellation Policy */}
            <VariantCancellation
              formData={formData}
              updateFormData={updateFormData}
              updateNestedField={updateNestedField}
            />

            {/* Deal Settings */}
            <VariantDealSettings
              key={`deal-settings-${variantId}`}
              dealInfo={formData.deal_info || {
                is_deal: false,
                deal_sold: 0,
                deal_type: 'limited_time',
                max_purchase_per_user: 1
              }}
              updateDealInfo={(info) => updateFormData('deal_info', info)}
              productType={product.product_type}
              basePrice={formData.price.base_price}
              productName={product.name}
              productImage={formData.images.find(img => img.is_primary)?.url}
            />
          </>
        ) : (
          <>
            {/* Non-hotel flow unchanged */}
            <VariantStock
              formData={formData}
              updateFormData={updateFormData}
              updateNestedField={updateNestedField}
            />

            <VariantAttributes
              formData={formData}
              updateFormData={updateFormData}
            />

            {renderProductTypeFields()}

            <VariantImages
              formData={formData}
              updateFormData={updateFormData}
              productId={productId!}
            />

            <VariantDimensions
              formData={formData}
              updateFormData={updateFormData}
              updateNestedField={updateNestedField}
            />

            <VariantShipping
              formData={formData}
              updateFormData={updateFormData}
              updateNestedField={updateNestedField}
            />

            {['movie_ticket', 'buffet_ticket', 'event_ticket', 'service'].includes(product.product_type) && (
              <VariantTimeSlot
                formData={formData}
                updateFormData={updateFormData}
                updateNestedField={updateNestedField}
              />
            )}

            <VariantCancellation
              formData={formData}
              updateFormData={updateFormData}
              updateNestedField={updateNestedField}
            />

            <VariantDealSettings
              key={`deal-settings-${variantId}`}
              dealInfo={formData.deal_info || {
                is_deal: false,
                deal_sold: 0,
                deal_type: 'limited_time',
                max_purchase_per_user: 1
              }}
              updateDealInfo={(info) => updateFormData('deal_info', info)}
              productType={product.product_type}
              basePrice={formData.price.base_price}
              productName={product.name}
              productImage={formData.images.find(img => img.is_primary)?.url}
            />
          </>
        )}

        {/* Submit Button */}
        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-4 pt-6 border-t pb-8 sm:pb-0">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full sm:w-auto px-6 py-3 sm:py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 text-center font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium shadow-sm"
          >
            {loading ? (
              <>
                <RefreshCw className="h-5 w-5 sm:h-4 sm:w-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save className="h-5 w-5 sm:h-4 sm:w-4" />
                Update Variant
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
} 