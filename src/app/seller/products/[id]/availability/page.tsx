'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Save, RefreshCw, AlertTriangle, Bed, Users, Square } from 'lucide-react';
import HotelAvailabilityCalendar from '../../add/components/HotelAvailabilityCalendar';

interface AvailabilityEntry {
  date: string;
  price_per_night: number;
  available_rooms: number;
  is_available: boolean;
}

interface HotelVariant {
  id: string;
  name: string;
  bed_type: string;
  max_occupancy: number;
  area_sq_ft: number;
  base_price_per_night: number;
  availability_calendar: AvailabilityEntry[];
}

interface HotelProduct {
  _id: string;
  name: string;
  product_type: string;
  type_specific: {
    hotel: {
      variants: HotelVariant[];
    };
  };
}

export default function HotelAvailabilityPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [product, setProduct] = useState<HotelProduct | null>(null);
  const [expandedVariants, setExpandedVariants] = useState<string[]>([]);

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('admin_token');
      
      // First, get the product to determine its type
      const productResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (productResponse.ok) {
        const productData = await productResponse.json();
        const fetchedProduct = productData.data;

        if (fetchedProduct.product_type !== 'hotel_booking') {
          setError('This product is not a hotel booking product');
          return;
        }

        setProduct(fetchedProduct);
      } else {
        throw new Error('Failed to fetch product');
      }
    } catch (error) {
      console.error('Error fetching product:', error);
      setError('Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  const handleVariantAvailabilityChange = async (variantId: string, newAvailability: AvailabilityEntry[]) => {
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('admin_token');
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/hotels/${productId}/variants/${variantId}/availability`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ availability_calendar: newAvailability }),
      });

      if (response.ok) {
        setSuccess('Variant availability updated successfully!');
        setTimeout(() => {
          setSuccess('');
        }, 3000);
        
        // Refresh product data to get updated availability
        fetchProduct();
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update variant availability');
      }
    } catch (error: any) {
      console.error('Error updating variant availability:', error);
      setError(error.message || 'Failed to update variant availability');
    } finally {
      setSaving(false);
    }
  };

  const toggleVariantExpansion = (variantId: string) => {
    setExpandedVariants(prev => 
      prev.includes(variantId) 
        ? prev.filter(id => id !== variantId)
        : [...prev, variantId]
    );
  };

  const getBedTypeLabel = (bedType: string) => {
    const bedTypes: { [key: string]: string } = {
      'single': 'Single Bed',
      'double': 'Double Bed',
      'queen': 'Queen Bed',
      'king': 'King Bed',
      'twin': 'Twin Beds',
      'suite': 'Suite'
    };
    return bedTypes[bedType] || bedType;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center space-x-4">
          <Link
            href={`/seller/products/${productId}`}
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Product
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Hotel Availability Management</h1>
            <p className="text-gray-600">Manage availability and pricing for each room variant in {product.name}</p>
          </div>
        </div>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <div className="flex">
            <AlertTriangle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">Success</h3>
              <div className="mt-2 text-sm text-green-700">{success}</div>
            </div>
          </div>
        </div>
      )}

      {/* Variants List */}
      <div className="space-y-6">
        {product.type_specific.hotel.variants && product.type_specific.hotel.variants.length > 0 ? (
          product.type_specific.hotel.variants.map((variant) => (
            <div key={variant.id} className="bg-white rounded-lg shadow border">
              {/* Variant Header */}
              <div className="bg-gray-50 px-6 py-4 rounded-t-lg">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <Bed className="h-6 w-6 text-green-600" />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{variant.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          Max {variant.max_occupancy} guests
                        </span>
                        <span className="flex items-center gap-1">
                          <Square className="h-4 w-4" />
                          {variant.area_sq_ft} sq ft
                        </span>
                        <span className="flex items-center gap-1">
                          {getBedTypeLabel(variant.bed_type)}
                        </span>
                        <span className="font-medium text-green-600">
                          ₹{variant.base_price_per_night.toLocaleString()}/night
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => toggleVariantExpansion(variant.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    {expandedVariants.includes(variant.id) ? 'Hide Calendar' : 'Show Calendar'}
                  </button>
                </div>
              </div>

              {/* Variant Availability Calendar */}
              {expandedVariants.includes(variant.id) && (
                <div className="p-6 border-t">
                  <div className="mb-4">
                    <h4 className="text-md font-medium text-gray-900 mb-2">
                      Availability Calendar - {variant.name}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Manage pricing and room availability for this specific room type.
                    </p>
                  </div>
                  
                  <HotelAvailabilityCalendar
                    availability={variant.availability_calendar || []}
                    onAvailabilityChange={(newAvailability) => 
                      handleVariantAvailabilityChange(variant.id, newAvailability)
                    }
                  />
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow border">
            <Bed className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Room Variants Found</h3>
            <p className="text-gray-600 mb-4">
              This hotel doesn't have any room variants configured yet.
            </p>
            <Link
              href={`/seller/products/${productId}/edit`}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Add Room Variants
            </Link>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-md p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">How to manage variant availability</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Each room variant has its own availability calendar</li>
          <li>• Click "Show Calendar" to manage availability for a specific room type</li>
          <li>• Set different prices for different dates (e.g., peak season vs off-season)</li>
          <li>• Manage room availability independently for each variant</li>
          <li>• Changes are saved automatically when you update the calendar</li>
        </ul>
      </div>
    </div>
  );
} 