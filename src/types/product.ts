export interface ProductVariant {
  _id: string;
  product_id: string;
  sku: string;
  variant_name: string;
  attributes: Array<{
    name: string;
    value: string;
    _id: string;
  }>;
  price: {
    base_price: number;
    sale_price: number;
    discount_percentage?: number;
  };
  stock: {
    quantity: number;
    low_stock_threshold: number;
    reserved_quantity: number;
  };
  status: string;
  images: Array<{
    url: string;
    is_primary: boolean;
    _id: string;
  }>;
  barcode?: string;
  is_low_stock?: boolean;
  available_quantity?: number;
  current_price?: number;
  dimensions?: {
    length?: number | null;
    width?: number | null;
    height?: number | null;
    weight?: number | null;
    unit: string;
  };
  shipping?: {
    weight?: number | null;
    dimensions?: {
      length?: number | null;
      width?: number | null;
      height?: number | null;
    };
    is_free_shipping: boolean;
    shipping_class: string;
  };
  type_specific?: any;
  time_slot?: {
    date?: string;
    start_time?: string;
    end_time?: string;
    is_available: boolean;
    max_capacity?: number;
    current_bookings: number;
  };
  cancellation_policy?: {
    allowed: boolean;
    refund_percentage: number;
    cancellation_window: number;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  brand: string;
  status: string;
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
  vendor_store_id: {
    _id: string;
    store_name: string;
    fullAddress: string;
    logoUrl: string | null;
    bannerUrl: string | null;
    carouselUrls: string[];
    galleryUrls: string[];
  };
  rating: {
    average: number;
    count: number;
  };
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_popular: boolean;
  is_trending: boolean;
  is_recommended: boolean;
  images: Array<{
    url: string;
    is_primary: boolean;
    _id: string;
  }>;
  attributes: Array<{
    name: string;
    value: string;
    _id: string;
  }>;
  specifications: Array<{
    name: string;
    value: string;
    _id: string;
  }>;
  tags: string[];
  warranty: string;
  return_policy: {
    allowed: boolean;
    days: number;
    conditions: string[];
  };
  product_type: string;
  timing: {
    start_date: string;
    end_date: string;
    daily_start_time: string;
    daily_end_time: string;
    timezone: string;
    is_recurring: boolean;
    recurring_pattern: string;
    excluded_dates: string[];
    included_dates: string[];
  };
  type_specific?: {
    movie?: {
      genre: string[];
    };
    hotel?: {
      amenities: string[];
      room_types: string[];
    };
    buffet?: {
      cuisine_type: string[];
    };
    event?: {
      event_type: string;
      venue: {
        name: string;
        address: string;
        coordinates: number[];
      };
      start_date: string;
      end_date: string;
      age_restriction: {
        min_age: number;
        max_age: number;
      };
    };
    service?: {
      service_area: string[];
    };
  };
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  availability: Array<{
    date: string;
    total_slots: number;
    booked_slots: number;
    is_available: boolean;
  }>;
  createdAt: string;
  updatedAt: string;
  variants: ProductVariant[];
} 