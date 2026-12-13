'use client';



import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  AlertTriangle,
  RefreshCw,
  MapPin,
  Search
} from 'lucide-react';
import BasicProductInfo from '../../add/components/BasicProductInfo';
import RetailProductFields from '../../add/components/RetailProductFields';
import MovieTicketFields from '../../add/components/MovieTicketFields';
import HotelBookingFields from '../../add/components/HotelBookingFields';
import BuffetTicketFields from '../../add/components/BuffetTicketFields';
import EventTicketFields from '../../add/components/EventTicketFields';
import ServiceFields from '../../add/components/ServiceFields';
import ProductImages from '../../add/components/ProductImages';
import ProductAttributes from '../../add/components/ProductAttributes';
import ProductSpecifications from '../../add/components/ProductSpecifications';
import ProductSettings from '../../add/components/ProductSettings';
import { normalizeQuillHtml } from '@/lib/utils';

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

interface Product {
  _id: string;
  name: string;
  slug?: string;
  description: string;
  brand: string;
  product_type: string;
  category: {
    _id: string;
    name: string;
    slug: string;
  };
  subcategory: {
    _id: string;
    name: string;
    slug: string;
  };
  hsn_code?: string;
  movie_id?: string;
  price?: {
    base_price: number;
    sale_price?: number;
    discount_percentage?: number;
  };
  stock?: {
    quantity: number;
    low_stock_threshold: number;
  };
  status: string;
  images: Array<{
    url: string;
    type?: 'image' | 'video';
    is_primary: boolean;
    orientation?: 'horizontal' | 'vertical' | 'square';
    _id: string;
  }>;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_popular: boolean;
  is_trending: boolean;
  is_recommended: boolean;
  type_specific?: any;
  warranty?: string;
  return_policy?: {
    allowed: boolean;
    days: number;
    conditions: string[];
  };
  seo?: {
    title?: string;
    description?: string;
    keywords: string[];
  };
  tags?: string[];
  attributes?: Array<{ name: string; value: string }>;
  specifications?: Array<{ name: string; value: string }>;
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
  availability?: Array<{
    date: Date;
    total_slots: number;
    booked_slots: number;
    is_available: boolean;
  }>;
}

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

export default function EditProduct() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Google Maps state for hotel location
  const [showHotelMap, setShowHotelMap] = useState(false);
  const [hotelMapError, setHotelMapError] = useState('');
  const hotelAutocompleteRef = useRef<HTMLInputElement>(null);
  const hotelMapRef = useRef<HTMLDivElement>(null);
  const hotelMapInstanceRef = useRef<google.maps.Map | null>(null);
  const hotelMarkerRef = useRef<google.maps.Marker | null>(null);
  const hotelAutocompleteInitializedRef = useRef<boolean>(false);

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
    status: 'active',
    images: [],
    is_featured: false,
    is_best_seller: false,
    is_new_arrival: false,
    is_popular: false,
    is_trending: false,
    is_recommended: false,
    warranty: '',
    return_policy: {
      allowed: true,
      days: 7,
      conditions: []
    },
    seo: {
      title: '',
      description: '',
      keywords: []
    },
    tags: [],
    attributes: [],
    specifications: [],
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

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  // Initialize Google Maps Autocomplete for hotel location
  useEffect(() => {
    const initializeHotelAutocomplete = () => {
      if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.places) {
        initializeHotelLocationAutocomplete();
      }
    };

    // Try to initialize immediately if Google Maps is already loaded
    initializeHotelAutocomplete();

    // Also try after a delay in case it's still loading
    const timer = setTimeout(initializeHotelAutocomplete, 1000);

    return () => clearTimeout(timer);
  }, []);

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
        const product = productData.data;
        if (product?.product_type !== 'hotel_booking') throw new Error('Accommodation only');

        // Use the appropriate endpoint based on product type
        let apiEndpoint = `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}`;

        if (product.product_type === 'hotel_booking') {
          apiEndpoint = `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/hotels/${productId}`;
        }

        const response = await fetch(apiEndpoint, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const data = await response.json();

          // Handle different response structures
          let productData;
          if (data.data && data.data.product) {
            // Hotel booking structure with nested product
            productData = data.data.product;
          } else if (data.data) {
            // Regular product structure
            productData = data.data;
          } else {
            throw new Error('Invalid response structure');
          }

          // Debug: Log the product data being loaded
          console.log('Product data loaded from API:', productData);
          console.log('HSN Code from API:', productData.hsn_code);
          console.log('Type Specific Data from API:', productData.type_specific);
          console.log('Event Data from API:', productData.type_specific?.event);
          console.log('New flags from API:', {
            is_popular: productData.is_popular,
            is_trending: productData.is_trending,
            is_recommended: productData.is_recommended
          });

          // Transform backend data to frontend format
          let transformedTypeSpecific = productData.type_specific || {};

          // Normalize rich-text descriptions when loading (clean Quill HTML)
          if (transformedTypeSpecific.hotel?.description) {
            transformedTypeSpecific = {
              ...transformedTypeSpecific,
              hotel: {
                ...transformedTypeSpecific.hotel,
                description: normalizeQuillHtml(transformedTypeSpecific.hotel.description)
              }
            };
          }

          // Transform event data for editing
          if (productData.product_type === 'event_ticket' && productData.type_specific?.event) {
            const eventData = productData.type_specific.event;
            transformedTypeSpecific = {
              ...transformedTypeSpecific,
              event: {
                ...eventData,
                // Ensure all required event fields are present with defaults
                duration: eventData.duration || 1,
                capacity: eventData.capacity || 100,
                event_type: eventData.event_type || [],
                start_date: eventData.start_date || '',
                end_date: eventData.end_date || '',
                dress_code: eventData.dress_code || '',
                food_beverages: eventData.food_beverages || false,
                parking_available: eventData.parking_available || false,
                // Convert age_restriction from object to string format for form
                age_restriction: eventData.age_restriction?.min_age
                  ? `${eventData.age_restriction.min_age}+`
                  : '',
                // Ensure venue has all required fields with defaults
                venue: {
                  name: eventData.venue?.name || '',
                  address: eventData.venue?.address || '',
                  city: eventData.venue?.city || '',
                  state: eventData.venue?.state || '',
                  postal_code: eventData.venue?.postal_code || '',
                  country: eventData.venue?.country || ''
                }
              }
            };
          }

          // Process images to ensure type field is set for videos
          const processedImages = (productData.images || []).map((img: any) => {
            // If type is already set, use it
            if (img.type) {
              return img;
            }
            // Otherwise, detect type from URL
            const url = img.url || '';
            const isVideo = /\.(mp4|webm|ogg|mov|avi|mpeg|mkv)(\?|$)/i.test(url);
            return {
              ...img,
              type: isVideo ? 'video' : 'image'
            };
          });

          setFormData({
            name: productData.name || '',
            slug: productData.slug || '',
            sku: productData.sku || '',
            description: normalizeQuillHtml(productData.description || ''),
            brand: productData.brand?._id || productData.brand || '',
            category: productData.category?._id || '',
            subcategory: productData.subcategory?._id || '',
            hsn_code: productData.hsn_code || '',
            movie_id: productData.movie_id || '',
            product_type: productData.product_type || 'retail',
            status: productData.status || 'active',
            images: processedImages,
            is_featured: productData.is_featured || false,
            is_best_seller: productData.is_best_seller || false,
            is_new_arrival: productData.is_new_arrival || false,
            is_popular: productData.is_popular || false,
            is_trending: productData.is_trending || false,
            is_recommended: productData.is_recommended || false,
            warranty: productData.warranty || '',
            return_policy: productData.return_policy || { allowed: true, days: 7, conditions: [] },
            seo: productData.seo || { title: '', description: '', keywords: [] },
            tags: productData.tags || [],
            attributes: productData.attributes || [],
            specifications: productData.specifications || [],
            type_specific: transformedTypeSpecific,
            timing: productData.timing || {
              timezone: 'UTC',
              is_recurring: false,
              recurring_pattern: 'daily',
              excluded_dates: [],
              included_dates: []
            },
            availability: productData.availability || []
          });

          // Debug: Log the formData after setting (especially for event products)
          if (productData.product_type === 'event_ticket') {
            console.log('Form Data set for Event Product:', {
              type_specific: productData.type_specific,
              timing: productData.timing
            });
          }

        } else {
          throw new Error('Failed to fetch product');
        }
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



  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const updateFormData = (field: string, value: any) => {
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

  const handleAmenityClick = (amenity: string) => {
    const currentAmenities = formData.type_specific?.hotel?.amenities || [];

    // Check if amenity is not already in the list
    if (!currentAmenities.includes(amenity)) {
      // Add the new amenity to the existing amenities array
      const newAmenities = [...currentAmenities, amenity];

      // Update the form data
      setFormData(prev => ({
        ...prev,
        type_specific: {
          ...prev.type_specific,
          hotel: {
            ...prev.type_specific?.hotel,
            amenities: newAmenities
          }
        }
      }));
    }
  };

  // Google Maps initialization functions for hotel location
  const initializeHotelLocationAutocomplete = () => {
    if (!window.google || !window.google.maps || !window.google.maps.places || !hotelAutocompleteRef.current || hotelAutocompleteInitializedRef.current) {
      return;
    }

    hotelAutocompleteInitializedRef.current = true;
    const autocomplete = new window.google.maps.places.Autocomplete(hotelAutocompleteRef.current, {
      types: ['establishment'],
      componentRestrictions: { country: 'in' }
    });

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (!place.geometry || !place.geometry.location) {
        setHotelMapError('No details available for input: ' + place.name);
        return;
      }

      const location = place.geometry.location;
      const lat = location.lat();
      const lng = location.lng();

      // Parse address components
      const addressComponents = place.address_components || [];
      let streetNumber = '';
      let route = '';
      let city = '';
      let state = '';
      let country = '';
      let postalCode = '';

      addressComponents.forEach((component: any) => {
        const types = component.types;
        if (types.includes('street_number')) {
          streetNumber = component.long_name;
        } else if (types.includes('route')) {
          route = component.long_name;
        } else if (types.includes('locality') || types.includes('administrative_area_level_2')) {
          city = component.long_name;
        } else if (types.includes('administrative_area_level_1')) {
          state = component.long_name;
        } else if (types.includes('country')) {
          country = component.long_name;
        } else if (types.includes('postal_code')) {
          postalCode = component.long_name;
        }
      });

      // Update hotel location data
      setFormData(prev => ({
        ...prev,
        type_specific: {
          ...prev.type_specific,
          hotel: {
            ...prev.type_specific?.hotel,
            location: {
              ...prev.type_specific?.hotel?.location,
              address: streetNumber ? `${streetNumber} ${route}`.trim() : route || prev.type_specific?.hotel?.location?.address || '',
              city: city || prev.type_specific?.hotel?.location?.city || '',
              state: state || prev.type_specific?.hotel?.location?.state || '',
              country: country || prev.type_specific?.hotel?.location?.country || '',
              pincode: postalCode || prev.type_specific?.hotel?.location?.pincode || '',
              coordinates: [lng, lat]
            }
          }
        }
      }));

      setHotelMapError('');
    });
  };

  const initializeHotelMap = () => {
    if (!window.google || !window.google.maps || !hotelMapRef.current) {
      setHotelMapError('Google Maps failed to load');
      return;
    }

    const currentLocation = formData.type_specific?.hotel?.location;
    const defaultCenter = currentLocation?.coordinates && currentLocation.coordinates.length === 2 ?
      { lat: currentLocation.coordinates[1], lng: currentLocation.coordinates[0] } :
      { lat: 20.5937, lng: 78.9629 }; // Default to India center

    hotelMapInstanceRef.current = new window.google.maps.Map(hotelMapRef.current, {
      center: defaultCenter,
      zoom: 15,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    });

    // Add marker if coordinates exist
    if (currentLocation?.coordinates && currentLocation.coordinates.length === 2) {
      hotelMarkerRef.current = new window.google.maps.Marker({
        position: defaultCenter,
        map: hotelMapInstanceRef.current,
        draggable: true
      });

      const marker = hotelMarkerRef.current;
      if (marker) {
        marker.addListener('dragend', () => {
          const position = marker.getPosition();
          if (position) {
            const lat = position.lat();
            const lng = position.lng();
            setFormData(prev => ({
              ...prev,
              type_specific: {
                ...prev.type_specific,
                hotel: {
                  ...prev.type_specific?.hotel,
                  location: {
                    ...prev.type_specific?.hotel?.location,
                    coordinates: [lng, lat]
                  }
                }
              }
            }));
          }
        });
      }
    }

    // Add click listener to map
    const map = hotelMapInstanceRef.current;
    if (map) {
      map.addListener('click', (event: google.maps.MapMouseEvent) => {
        if (event.latLng) {
          const lat = event.latLng.lat();
          const lng = event.latLng.lng();

          // Remove existing marker
          if (hotelMarkerRef.current) {
            hotelMarkerRef.current.setMap(null);
          }

          // Add new marker
          hotelMarkerRef.current = new window.google.maps.Marker({
            position: { lat, lng },
            map: hotelMapInstanceRef.current,
            draggable: true
          });

          const newMarker = hotelMarkerRef.current;
          if (newMarker) {
            newMarker.addListener('dragend', () => {
              const position = newMarker.getPosition();
              if (position) {
                const newLat = position.lat();
                const newLng = position.lng();
                setFormData(prev => ({
                  ...prev,
                  type_specific: {
                    ...prev.type_specific,
                    hotel: {
                      ...prev.type_specific?.hotel,
                      location: {
                        ...prev.type_specific?.hotel?.location,
                        coordinates: [newLng, newLat]
                      }
                    }
                  }
                }));
              }
            });
          }

          // Update form data
          setFormData(prev => ({
            ...prev,
            type_specific: {
              ...prev.type_specific,
              hotel: {
                ...prev.type_specific?.hotel,
                location: {
                  ...prev.type_specific?.hotel?.location,
                  coordinates: [lng, lat]
                }
              }
            }
          }));
        }
      });
    }
  };

  const handleHotelMapToggle = () => {
    setShowHotelMap(!showHotelMap);
    if (!showHotelMap && !hotelMapInstanceRef.current) {
      setTimeout(() => {
        initializeHotelMap();
      }, 100);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('admin_token');

      // Debug: Log formData before preparing the update
      console.log('=== FORM DATA BEFORE SAVE ===');
      console.log('Full formData:', formData);
      if (formData.product_type === 'event_ticket') {
        console.log('formData.type_specific:', formData.type_specific);
        console.log('formData.type_specific.event:', formData.type_specific.event);
      }

      let apiEndpoint = `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}`;
      if (formData.product_type === 'hotel_booking') {
        apiEndpoint = `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/hotels/${productId}`;
      }

      // For hotel products, ensure SKU is present before preparing data
      let finalSku = formData.sku;
      if (formData.product_type === 'hotel_booking') {
        if (!finalSku || finalSku.trim() === '') {
          finalSku = 'HOTEL-' + Date.now();
          console.log('Auto-generated SKU for hotel:', finalSku);
        }
      }

      // Prepare the data to send
      const updateData = {
        ...formData,
        // Ensure all new fields are included
        sku: finalSku,
        hsn_code: formData.hsn_code,
        slug: formData.slug,
        is_popular: formData.is_popular,
        is_trending: formData.is_trending,
        is_recommended: formData.is_recommended,
        timing: formData.timing,
        availability: formData.availability,
        // Ensure nested objects are properly structured
        type_specific: {
          ...formData.type_specific,
          // For hotel bookings, ensure the hotel structure is maintained
          ...(formData.product_type === 'hotel_booking' && {
            hotel: {
              ...formData.type_specific.hotel
            }
          }),
          // For event tickets, ensure all event fields are maintained
          ...(formData.product_type === 'event_ticket' && {
            event: {
              ...formData.type_specific.event,
              // Explicitly include all important event fields
              start_date: formData.type_specific.event?.start_date,
              end_date: formData.type_specific.event?.end_date,
              duration: formData.type_specific.event?.duration,
              capacity: formData.type_specific.event?.capacity,
              event_type: formData.type_specific.event?.event_type || [],
              age_restriction: formData.type_specific.event?.age_restriction || '',
              dress_code: formData.type_specific.event?.dress_code || '',
              food_beverages: formData.type_specific.event?.food_beverages || false,
              parking_available: formData.type_specific.event?.parking_available || false,
              // Ensure venue object is complete
              venue: {
                name: formData.type_specific.event?.venue?.name || '',
                address: formData.type_specific.event?.venue?.address || '',
                city: formData.type_specific.event?.venue?.city || '',
                state: formData.type_specific.event?.venue?.state || '',
                postal_code: formData.type_specific.event?.venue?.postal_code || '',
                country: formData.type_specific.event?.venue?.country || ''
              }
            }
          })
        }
      };

      // Build payload to satisfy backend validation
      const payload = { ...updateData } as any;

      // Normalize rich-text descriptions (remove double <p> wrappers, strip inline styles from Quill)
      if (payload.description) {
        payload.description = normalizeQuillHtml(payload.description);
      }
      if (payload.product_type === 'hotel_booking' && payload.type_specific?.hotel?.description) {
        payload.type_specific.hotel.description = normalizeQuillHtml(payload.type_specific.hotel.description);
      }

      // Ensure product_type present
      if (!payload.product_type && formData.product_type) {
        payload.product_type = formData.product_type;
      }
      // Remove warranty for buffet products
      if (payload.product_type === 'buffet_ticket') {
        delete payload.warranty;
      }

      // Handle movie_id - only include for movie_ticket products, remove for others
      if (payload.product_type !== 'movie_ticket') {
        delete payload.movie_id;
      } else if (!payload.movie_id || payload.movie_id.trim() === '') {
        // For movie_ticket products, movie_id is required
        throw new Error('Movie ID is required for movie ticket products');
      }

      // Fix validation issues
      // 1. Handle empty brand - make it optional
      if (!payload.brand || payload.brand.trim() === '') {
        delete payload.brand;
      }

      // 2. Handle empty HSN code - make it optional
      if (!payload.hsn_code || payload.hsn_code.trim() === '') {
        delete payload.hsn_code;
      }

      // 3. Handle empty SKU - for hotel products, SKU is required; for others it's optional
      if (payload.product_type === 'hotel_booking') {
        // For hotel products, ensure SKU is ALWAYS present (should already be set above)
        if (!payload.sku || payload.sku.trim() === '') {
          payload.sku = 'HOTEL-AUTO-' + Date.now(); // Fallback auto-generate SKU
          console.warn('SKU was empty for hotel product, auto-generated:', payload.sku);
        }
      } else {
        // For non-hotel products, make SKU optional
        if (!payload.sku || payload.sku.trim() === '') {
          delete payload.sku;
        }
      }

      // 3. Fix age_restriction for event products - convert to object format
      if (payload.product_type === 'event_ticket' && payload.type_specific?.event?.age_restriction) {
        const ageRestriction = payload.type_specific.event.age_restriction;
        // If it's a string like "18+", extract the number and create object
        if (typeof ageRestriction === 'string') {
          const match = ageRestriction.match(/(\d+)/);
          if (match) {
            const minAge = parseInt(match[1], 10);
            payload.type_specific.event.age_restriction = {
              min_age: minAge,
              max_age: null // No max age specified
            };
          } else {
            // If no number found, remove the field
            delete payload.type_specific.event.age_restriction;
          }
        } else if (typeof ageRestriction === 'number') {
          // If it's already a number, convert to object format
          payload.type_specific.event.age_restriction = {
            min_age: ageRestriction,
            max_age: null
          };
        }
      }

      // Clean up type_specific data based on product type (same as add page)
      if (payload.type_specific) {
        // Remove hotel-specific data for non-hotel products
        if (payload.product_type !== 'hotel_booking' && payload.type_specific.hotel) {
          delete payload.type_specific.hotel;
        }

        // Remove movie-specific data for non-movie products
        if (payload.product_type !== 'movie_ticket' && payload.type_specific.movie) {
          delete payload.type_specific.movie;
        }

        // Remove buffet-specific data for non-buffet products
        if (payload.product_type !== 'buffet_ticket' && payload.type_specific.buffet) {
          delete payload.type_specific.buffet;
        }

        // Remove event-specific data for non-event products
        if (payload.product_type !== 'event_ticket' && payload.type_specific.event) {
          delete payload.type_specific.event;
        }

        // Remove service-specific data for non-service products
        if (payload.product_type !== 'service' && payload.type_specific.service) {
          delete payload.type_specific.service;
        }
      }

      // Clean up timing object - remove null/empty date values and format dates properly
      // Only include timing for products that need it (event_ticket, buffet_ticket, service)
      if (payload.timing) {
        const productTypesNeedingTiming = ['event_ticket', 'buffet_ticket', 'service'];

        if (!productTypesNeedingTiming.includes(payload.product_type)) {
          // Remove timing for products that don't need it
          delete payload.timing;
        } else {
          // Clean up timing for products that do need it
          const cleanedTiming: any = {
            timezone: payload.timing.timezone || 'UTC',
            is_recurring: payload.timing.is_recurring || false,
            recurring_pattern: payload.timing.recurring_pattern || 'daily',
            excluded_dates: payload.timing.excluded_dates || [],
            included_dates: payload.timing.included_dates || []
          };

          // Only include start_date if it's a valid date
          if (payload.timing.start_date) {
            const startDate = payload.timing.start_date instanceof Date
              ? payload.timing.start_date.toISOString()
              : payload.timing.start_date;
            if (startDate && startDate !== '' && startDate !== null) {
              cleanedTiming.start_date = startDate;
            }
          }

          // Only include end_date if it's a valid date (not null or empty)
          if (payload.timing.end_date) {
            const endDate = payload.timing.end_date instanceof Date
              ? payload.timing.end_date.toISOString()
              : payload.timing.end_date;
            if (endDate && endDate !== '' && endDate !== null) {
              cleanedTiming.end_date = endDate;
            }
          }

          // Only include daily times if they're not empty
          if (payload.timing.daily_start_time && payload.timing.daily_start_time.trim() !== '') {
            cleanedTiming.daily_start_time = payload.timing.daily_start_time;
          }
          if (payload.timing.daily_end_time && payload.timing.daily_end_time.trim() !== '') {
            cleanedTiming.daily_end_time = payload.timing.daily_end_time;
          }

          payload.timing = cleanedTiming;
        }
      }

      // Debug: Log the data being sent for update
      console.log('Product update data being sent to API:', payload);
      console.log('SKU being sent:', payload.sku);
      console.log('HSN Code being sent:', payload.hsn_code);
      console.log('Brand being sent:', payload.brand);
      console.log('Product Type:', payload.product_type);
      console.log('Type Specific being sent:', payload.type_specific);
      if (payload.product_type === 'hotel_booking') {
        console.log('=== HOTEL PRODUCT UPDATE ===');
        console.log('Hotel SKU:', payload.sku);
        console.log('Hotel data being sent:', payload.type_specific?.hotel);
      }
      if (payload.product_type === 'event_ticket') {
        console.log('Event data being sent:', payload.type_specific?.event);
        console.log('Event venue being sent:', payload.type_specific?.event?.venue);
        console.log('Event duration being sent:', payload.type_specific?.event?.duration);
        console.log('Event capacity being sent:', payload.type_specific?.event?.capacity);
        console.log('Event age_restriction being sent:', payload.type_specific?.event?.age_restriction);
        console.log('Event dress_code being sent:', payload.type_specific?.event?.dress_code);
      }
      console.log('New flags being sent:', {
        is_popular: payload.is_popular,
        is_trending: payload.is_trending,
        is_recommended: payload.is_recommended
      });

      const response = await fetch(apiEndpoint, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setSuccess('Product updated successfully!');
        setTimeout(() => {
          router.push(`/seller/products/${productId}`);
        }, 1500);
      } else {
        const errorData = await response.json();
        console.error('=== API ERROR RESPONSE ===');
        console.error('Status:', response.status);
        console.error('Error Data:', errorData);
        console.error('Error Message:', errorData.message);
        console.error('Error Details:', errorData.error);
        const errorMessage = errorData.error || errorData.message || 'Failed to update product';
        throw new Error(errorMessage);
      }
    } catch (error: any) {
      console.error('Error updating product:', error);
      setError(error.message || 'Failed to update product');
    } finally {
      setSaving(false);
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
            onAmenityClick={handleAmenityClick}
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link
            href={`/seller/products/${productId}`}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Product
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
            <p className="text-gray-600">Update product information and settings</p>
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

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Product Type - Compact, disabled for existing products */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Product Type</h2>
            <p className="text-sm text-gray-600">Product type cannot be changed for existing products</p>
          </div>
          <div className="max-w-md">
            <select
              value={formData.product_type}
              onChange={(e) => updateFormData('product_type', e.target.value)}
              disabled
              className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-700 cursor-not-allowed"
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
          isEdit={true}
        />

        {/* Product Type Specific Fields */}
        {renderProductTypeFields()}

        {/* Product Images */}
        <ProductImages
          images={formData.images.map(img => ({
            url: img.url,
            type: (img.type || (img.url.match(/\.(mp4|webm|ogg|mov|avi|mpeg|mkv)(\?|$)/i) ? 'video' : 'image')) as 'image' | 'video',
            is_primary: img.is_primary,
            orientation: img.orientation
          }))}
          onImagesChange={(images) => updateFormData('images', images)}
        />

        {/* Product Attributes - Always visible for all product types */}
        <ProductAttributes
          attributes={formData.attributes}
          onAttributesChange={(attributes) => updateFormData('attributes', attributes)}
        />

        {/* Product Specifications - Always visible for all product types */}
        <ProductSpecifications
          specifications={formData.specifications}
          onSpecificationsChange={(specifications) => updateFormData('specifications', specifications)}
        />

        {/* Hotel-specific fields only for hotel bookings */}
        {formData.product_type === 'hotel_booking' ? (
          <>
            {/* Hotel Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Hotel Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Star Rating
                  </label>
                  <select
                    value={formData.type_specific?.hotel?.star_rating || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      star_rating: parseInt(e.target.value)
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Star Rating</option>
                    <option value="1">1 Star</option>
                    <option value="2">2 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="5">5 Stars</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-in Time
                  </label>
                  <input
                    type="time"
                    value={formData.type_specific?.hotel?.check_in_time || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      check_in_time: e.target.value
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-out Time
                  </label>
                  <input
                    type="time"
                    value={formData.type_specific?.hotel?.check_out_time || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      check_out_time: e.target.value
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.type_specific?.hotel?.pet_friendly || false}
                      onChange={(e) => updateNestedField('type_specific', 'hotel', {
                        ...formData.type_specific?.hotel,
                        pet_friendly: e.target.checked
                      })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Pet Friendly</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.type_specific?.hotel?.smoking_allowed || false}
                      onChange={(e) => updateNestedField('type_specific', 'hotel', {
                        ...formData.type_specific?.hotel,
                        smoking_allowed: e.target.checked
                      })}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Smoking Allowed</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Hotel Description */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Hotel Description</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.type_specific?.hotel?.description || ''}
                  onChange={(e) => updateNestedField('type_specific', 'hotel', {
                    ...formData.type_specific?.hotel,
                    description: e.target.value
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                  placeholder="Enter detailed hotel description..."
                />
              </div>
            </div>

            {/* Hotel Location */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Hotel Location</h3>

              {/* Google Maps Location Search */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Location (Optional)
                  <span className="text-xs text-gray-500 ml-1">- Start typing to get suggestions</span>
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    ref={hotelAutocompleteRef}
                    type="text"
                    placeholder="Type hotel name or address to search and auto-fill..."
                    onFocus={() => {
                      if (typeof window !== 'undefined' && window.google?.maps?.places && hotelAutocompleteRef.current) {
                        initializeHotelLocationAutocomplete();
                      }
                    }}
                    className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {hotelMapError && (
                  <p className="text-red-500 text-xs mt-1">{hotelMapError}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  <input
                    type="text"
                    value={formData.type_specific?.hotel?.location?.address || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      location: {
                        ...formData.type_specific?.hotel?.location,
                        address: e.target.value
                      }
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter hotel address"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address Line 2 (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.type_specific?.hotel?.location?.address_line_2 || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      location: {
                        ...formData.type_specific?.hotel?.location,
                        address_line_2: e.target.value
                      }
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter additional address details (floor, wing, etc.)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    value={formData.type_specific?.hotel?.location?.city || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      location: {
                        ...formData.type_specific?.hotel?.location,
                        city: e.target.value
                      }
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter city"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    State
                  </label>
                  <input
                    type="text"
                    value={formData.type_specific?.hotel?.location?.state || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      location: {
                        ...formData.type_specific?.hotel?.location,
                        state: e.target.value
                      }
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter state"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Country
                  </label>
                  <input
                    type="text"
                    value={formData.type_specific?.hotel?.location?.country || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      location: {
                        ...formData.type_specific?.hotel?.location,
                        country: e.target.value
                      }
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter country"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={formData.type_specific?.hotel?.location?.pincode || ''}
                    onChange={(e) => updateNestedField('type_specific', 'hotel', {
                      ...formData.type_specific?.hotel,
                      location: {
                        ...formData.type_specific?.hotel?.location,
                        pincode: e.target.value
                      }
                    })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter pincode"
                  />
                </div>
              </div>



              {/* Coordinates Section */}
              <div className="border-t border-gray-200 pt-4 mt-4">
                <div className="flex justify-between items-center mb-3">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700">Geographic Coordinates (Optional)</h4>
                    <p className="text-xs text-gray-500">
                      Enter coordinates manually or use the map to set the exact location.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleHotelMapToggle}
                    className="flex items-center space-x-2 px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                  >
                    <MapPin className="h-4 w-4" />
                    <span>{showHotelMap ? 'Hide Map' : 'Show Map'}</span>
                  </button>
                </div>

                {/* Map Container */}
                {showHotelMap && (
                  <div className="mb-4">
                    <div
                      ref={hotelMapRef}
                      className="w-full h-64 border border-gray-300 rounded-lg"
                      style={{ minHeight: '256px' }}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Click on the map or drag the marker to set the exact hotel location.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      value={formData.type_specific?.hotel?.location?.coordinates?.[0] || ''}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        setFormData(prev => {
                          const lat = prev.type_specific?.hotel?.location?.coordinates?.[1] || 0;
                          const newCoordinates = value !== 0 || lat !== 0 ? [value || 0, lat] : undefined;

                          return {
                            ...prev,
                            type_specific: {
                              ...prev.type_specific,
                              hotel: {
                                ...prev.type_specific?.hotel,
                                location: {
                                  ...prev.type_specific?.hotel?.location,
                                  coordinates: newCoordinates
                                }
                              }
                            }
                          };
                        });

                        // Update map marker if map is open and coordinates are valid
                        if (showHotelMap && hotelMapInstanceRef.current && value !== 0 && formData.type_specific?.hotel?.location?.coordinates?.[1] !== 0) {
                          setTimeout(() => {
                            if (hotelMapInstanceRef.current) {
                              const currentLat = formData.type_specific?.hotel?.location?.coordinates?.[1] || 0;
                              const newPosition = { lat: currentLat, lng: value };
                              hotelMapInstanceRef.current.setCenter(newPosition);
                              if (hotelMarkerRef.current) {
                                hotelMarkerRef.current.setPosition(newPosition);
                              }
                            }
                          }, 0);
                        }
                      }}
                      placeholder="e.g., 78.9629"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      value={formData.type_specific?.hotel?.location?.coordinates?.[1] || ''}
                      onChange={(e) => {
                        const value = parseFloat(e.target.value);
                        setFormData(prev => {
                          const lng = prev.type_specific?.hotel?.location?.coordinates?.[0] || 0;
                          const newCoordinates = lng !== 0 || value !== 0 ? [lng, value || 0] : undefined;

                          return {
                            ...prev,
                            type_specific: {
                              ...prev.type_specific,
                              hotel: {
                                ...prev.type_specific?.hotel,
                                location: {
                                  ...prev.type_specific?.hotel?.location,
                                  coordinates: newCoordinates
                                }
                              }
                            }
                          };
                        });

                        // Update map marker if map is open and coordinates are valid
                        if (showHotelMap && hotelMapInstanceRef.current && formData.type_specific?.hotel?.location?.coordinates?.[0] !== 0 && value !== 0) {
                          setTimeout(() => {
                            if (hotelMapInstanceRef.current) {
                              const currentLng = formData.type_specific?.hotel?.location?.coordinates?.[0] || 0;
                              const newPosition = { lat: value, lng: currentLng };
                              hotelMapInstanceRef.current.setCenter(newPosition);
                              if (hotelMarkerRef.current) {
                                hotelMarkerRef.current.setPosition(newPosition);
                              }
                            }
                          }, 0);
                        }
                      }}
                      placeholder="e.g., 20.5937"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Product Attributes */}
            <ProductAttributes
              attributes={formData.attributes}
              onAttributesChange={(attributes) => updateFormData('attributes', attributes)}
            />

            {/* Hotel Amenities */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Hotel Amenities</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amenities (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.type_specific?.hotel?.amenities?.join(', ') || ''}
                  onChange={(e) => updateNestedField('type_specific', 'hotel', {
                    ...formData.type_specific?.hotel,
                    amenities: e.target.value.split(',').map(item => item.trim()).filter(item => item)
                  })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="WiFi, Pool, Gym, Restaurant, etc."
                />
              </div>
            </div>

            {/* 
            Room Variants & Availability - COMMENTED OUT
            Since variants are managed separately through the variants section,
            this section is not needed in the product edit form.
            
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Room Variants & Availability</h3>
              <p className="text-sm text-gray-600 mb-4">
                Add different room types and manage their availability calendars. 
                Each room variant will have its own pricing and availability.
              </p>
              <div className="text-center py-8 text-gray-500">
                <p>Room variants are managed separately in the Variants section</p>
                <p className="text-sm mt-2">Go to: Products → [Product Name] → Variants</p>
              </div>
            </div>
            */}
          </>
        ) : null}

        {/* Product Settings - Always visible for all product types */}
        <ProductSettings
          formData={formData}
          updateFormData={updateFormData}
          updateNestedField={updateNestedField}
        />

        {/* Form Actions */}
        <div className="flex justify-end gap-4 pt-6 border-t">
          <Link
            href={`/seller/products/${productId}`}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
} 