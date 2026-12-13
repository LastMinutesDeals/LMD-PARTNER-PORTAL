'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Package,
  MoreHorizontal,
  Download,
  Upload,
  Settings,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  ImageIcon,
  Tag,
  Layers
} from 'lucide-react';
import Link from 'next/link';
import { API_CONFIG, apiRequest } from '@/config/api';
import React from 'react';

interface Brand {
  _id: string;
  name: string;
  slug: string;
  is_active: boolean;
  status: string;
}

interface Product {
  _id: string;
  name: string;
  slug?: string;
  description: string;
  brand_id: string;
  brand: Brand;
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
  status: string;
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
  rating: {
    average: number;
    count: number;
  };
  seo: {
    title?: string;
    description?: string;
    keywords: string[];
  };
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  is_popular: boolean;
  is_trending: boolean;
  is_recommended: boolean;
  warranty?: string;
  return_policy: {
    allowed: boolean;
    days: number;
    conditions: string[];
  };
  product_type?: string;
  type_specific: {
    movie?: any;
    hotel?: any;
    buffet?: any;
    event?: any;
    service?: any;
    retail?: any;
  };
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
  createdAt: string;
  updatedAt: string;
  variants?: ProductVariant[];
}

interface ProductVariant {
  _id: string;
  sku: string;
  variant_name: string;
  attributes: Array<{
    name: string;
    value: string;
    _id: string;
  }>;
  price: {
    base_price: number;
    sale_price?: number;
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
  hsn_code?: string;
  dimensions: {
    length?: number;
    width?: number;
    height?: number;
    weight?: number;
    unit: string;
  };
  barcode?: string;
  shipping: {
    weight?: number;
    dimensions: {
      length?: number;
      width?: number;
      height?: number;
    };
    is_free_shipping: boolean;
    shipping_class: string;
  };
  type_specific: {
    movie?: any;
    hotel?: any;
    buffet?: any;
    event?: any;
    service?: any;
  };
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
  deal_info?: {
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
  is_low_stock?: boolean;
  available_quantity?: number;
  current_price?: number;
  is_deal_active?: boolean;
  is_deal_expired?: boolean;
  deal_quantity_remaining?: number;
  deal_sold_percentage?: number;
  deal_time_remaining?: number;
  deal_savings_amount?: number;
}

interface StockUpdateModal {
  isOpen: boolean;
  variant: ProductVariant | null;
  type: 'add' | 'subtract' | 'set';
}

interface FlagsEditModal {
  isOpen: boolean;
  product: Product | null;
}

interface DealModalState {
  isOpen: boolean;
  productId: string | null;
  variant: ProductVariant | null;
}

interface DealFormState {
  is_deal: boolean;
  deal_discount_percentage: string;
  deal_quantity: string;
  max_purchase_per_user: string;
  deal_start_date: string;
  deal_end_date: string;
  deal_title: string;
  deal_description: string;
}

export default function SellerProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(''); // Immediate value for input
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(''); // Debounced value for API calls
  const [statusFilter, setStatusFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [expandedProducts, setExpandedProducts] = useState<string[]>([]);
  const [stockUpdateModal, setStockUpdateModal] = useState<StockUpdateModal>({
    isOpen: false,
    variant: null,
    type: 'add'
  });
  const [stockQuantity, setStockQuantity] = useState('');
  const [updatingStock, setUpdatingStock] = useState(false);
  const [vendorStoreId, setVendorStoreId] = useState<string | null>(null);
  const [flagsEditModal, setFlagsEditModal] = useState<FlagsEditModal>({
    isOpen: false,
    product: null
  });
  const [flags, setFlags] = useState({
    is_featured: false,
    is_best_seller: false,
    is_new_arrival: false,
    is_popular: false,
    is_trending: false,
    is_recommended: false
  });
  const [updatingFlags, setUpdatingFlags] = useState(false);
  const [dealModal, setDealModal] = useState<DealModalState>({
    isOpen: false,
    productId: null,
    variant: null
  });
  const [dealForm, setDealForm] = useState<DealFormState>({
    is_deal: false,
    deal_discount_percentage: '',
    deal_quantity: '',
    max_purchase_per_user: '',
    deal_start_date: '',
    deal_end_date: '',
    deal_title: '',
    deal_description: ''
  });
  const [savingDeal, setSavingDeal] = useState(false);

  // Pagination state
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  // Ref for debounce timer
  const searchDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchVendorProfile();
  }, []);

  // Debounce search term: Update debouncedSearchTerm after user stops typing
  useEffect(() => {
    // Clear existing timer
    if (searchDebounceTimerRef.current) {
      clearTimeout(searchDebounceTimerRef.current);
    }

    // Set new timer to update debounced value after 500ms
    searchDebounceTimerRef.current = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    // Cleanup function
    return () => {
      if (searchDebounceTimerRef.current) {
        clearTimeout(searchDebounceTimerRef.current);
      }
    };
  }, [searchTerm]);

  useEffect(() => {
    if (vendorStoreId) {
      fetchProducts();
    }
  }, [vendorStoreId, pagination.page, pagination.limit, statusFilter, debouncedSearchTerm]);

  // Reset to page 1 when filters change (but not when vendorStoreId is first set)
  useEffect(() => {
    if (vendorStoreId && pagination.page !== 1) {
      setPagination(prev => ({ ...prev, page: 1 }));
    }
  }, [statusFilter, debouncedSearchTerm]);

  // Auto-hide success messages
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        setSuccess('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  // Auto-hide error messages
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError('');
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const fetchVendorProfile = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await apiRequest<any>(API_CONFIG.ENDPOINTS.RETAIL.VENDOR_PROFILE);
      console.log('Vendor profile data:', response);
      
      if (response.success && response.data) {
        setVendorStoreId(response.data._id);
      } else {
        throw new Error('No vendor store found for this user');
      }
    } catch (error) {
      console.error('Error fetching vendor profile:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch vendor profile');
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      if (!vendorStoreId) {
        console.log('No vendor store ID available, skipping product fetch');
        return;
      }

      setLoading(true);
      setError('');
      
      // Build query parameters for pagination and filters
      const queryParams = new URLSearchParams();
      queryParams.append('product_type', 'hotel_booking');
      queryParams.append('page', pagination.page.toString());
      queryParams.append('limit', pagination.limit.toString());
      if (statusFilter && statusFilter !== 'all') {
        queryParams.append('status', statusFilter);
      }
      if (debouncedSearchTerm) {
        queryParams.append('search', debouncedSearchTerm);
      }
      
      const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.PRODUCTS_BY_VENDOR(vendorStoreId)}?${queryParams.toString()}`;
      const response = await apiRequest<any>(endpoint);
      console.log('Products data:', response);
      
      if (response.success && response.data) {
        // Handle both possible response structures
        let productsData, paginationData;
        
        if (response.data.products) {
          // New structure: { status, data: { products, pagination } }
          productsData = response.data.products;
          paginationData = response.data.pagination;
        } else if (Array.isArray(response.data)) {
          // Old structure: { status, data: [products] }
          productsData = response.data;
          paginationData = response.pagination;
        } else {
          productsData = [];
          paginationData = { total: 0, page: 1, limit: 10, pages: 0 };
        }

        setProducts((productsData || []).filter((p: Product) => p.product_type === 'hotel_booking'));

        // Update pagination state
        if (paginationData) {
          setPagination(prev => ({
            ...prev,
            total: paginationData.total || 0,
            pages: paginationData.pages || 0,
          }));
        }
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductVariants = async (productId: string) => {
    try {
      const endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.PRODUCT_VARIANTS_BY_PRODUCT(productId)}`;
      const response = await apiRequest<ProductVariant[]>(endpoint);
      
      if (response.success) {
        return response.data || [];
      }
    } catch (error) {
      console.error('Error fetching variants:', error);
    }
    return [];
  };

  const toggleProductExpansion = async (productId: string) => {
    if (expandedProducts.includes(productId)) {
      setExpandedProducts(expandedProducts.filter(id => id !== productId));
    } else {
      setExpandedProducts([...expandedProducts, productId]);
      // Fetch variants if not already loaded
      const product = products.find(p => p._id === productId);
      if (product && !product.variants) {
        const variants = await fetchProductVariants(productId);
        setProducts(products.map(p =>
          p._id === productId ? { ...p, variants } : p
        ));
      }
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const response = await apiRequest(`${API_CONFIG.ENDPOINTS.RETAIL.PRODUCTS}/${productId}`, {
        method: 'DELETE',
      });

      if (response.success) {
        setProducts(products.filter(p => p._id !== productId));
        setSuccess('Product deleted successfully');
      } else {
        throw new Error(response.message || 'Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      setError(error instanceof Error ? error.message : 'Failed to delete product. Please try again.');
    }
  };

  const handleDeleteVariant = async (variantId: string, productId: string) => {
    if (!confirm('Are you sure you want to delete this variant?')) return;

    try {
      const endpoint = `/lmd/api/v1/retail/products/${productId}/variants/${variantId}`;
      const response = await apiRequest(endpoint, {
        method: 'DELETE',
      });

      if (response.success) {
        // Update the product's variants list
        setProducts(products.map(p =>
          p._id === productId
            ? { ...p, variants: p.variants?.filter(v => v._id !== variantId) || [] }
            : p
        ));
        setSuccess('Variant deleted successfully');
      } else {
        throw new Error(response.message || 'Failed to delete variant');
      }
    } catch (error) {
      console.error('Error deleting variant:', error);
      setError(error instanceof Error ? error.message : 'Failed to delete variant. Please try again.');
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedProducts.length === 0) {
      setError('Please select products first');
      return;
    }

    try {
      const endpoint = '/lmd/api/v1/retail/products/bulk-action';
      const response = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          productIds: selectedProducts,
          action: action
        }),
      });

      if (response.success) {
        fetchProducts();
        setSelectedProducts([]);
        setSuccess(`Bulk action "${action}" completed successfully`);
      } else {
        throw new Error(response.message || 'Failed to perform bulk action');
      }
    } catch (error) {
      console.error('Error performing bulk action:', error);
      setError(error instanceof Error ? error.message : 'Failed to perform bulk action. Please try again.');
    }
  };

  const openStockUpdateModal = (variant: ProductVariant, type: 'add' | 'subtract' | 'set') => {
    setStockUpdateModal({
      isOpen: true,
      variant,
      type
    });
    setStockQuantity('');
  };

  const closeStockUpdateModal = () => {
    setStockUpdateModal({
      isOpen: false,
      variant: null,
      type: 'add'
    });
    setStockQuantity('');
  };

  const openFlagsEditModal = (product: Product) => {
    setFlagsEditModal({
      isOpen: true,
      product
    });
    setFlags({
      is_featured: product.is_featured || false,
      is_best_seller: product.is_best_seller || false,
      is_new_arrival: product.is_new_arrival || false,
      is_popular: product.is_popular || false,
      is_trending: product.is_trending || false,
      is_recommended: product.is_recommended || false
    });
  };

  const closeFlagsEditModal = () => {
    setFlagsEditModal({
      isOpen: false,
      product: null
    });
    setFlags({
      is_featured: false,
      is_best_seller: false,
      is_new_arrival: false,
      is_popular: false,
      is_trending: false,
      is_recommended: false
    });
  };

  const formatDateForInput = (date?: string | Date) => {
    if (!date) return '';
    const dateObj = new Date(date);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  const formatDealDisplayDate = (date?: string | Date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const resetDealForm = () => {
    setDealForm({
      is_deal: false,
      deal_discount_percentage: '',
      deal_quantity: '',
      max_purchase_per_user: '',
      deal_start_date: '',
      deal_end_date: '',
      deal_title: '',
      deal_description: ''
    });
  };

  const openDealModal = (productId: string, variant: ProductVariant) => {
    setDealModal({
      isOpen: true,
      productId,
      variant
    });
    // Convert -1 or null to empty string for display (empty means unlimited)
    const dealQuantity = variant.deal_info?.deal_quantity;
    const dealQuantityDisplay = (dealQuantity === -1 || dealQuantity === null || dealQuantity === undefined)
      ? ''
      : String(dealQuantity);

    // Get discount percentage from deal_info, or calculate from price difference, or use price discount_percentage
    let discountPercentage = '';
    if (variant.deal_info?.deal_discount_percentage !== undefined && variant.deal_info?.deal_discount_percentage !== null) {
      discountPercentage = String(variant.deal_info.deal_discount_percentage);
    } else if (variant.price?.base_price && variant.price?.sale_price && variant.price.base_price > 0) {
      // Calculate discount from price difference
      const calculatedDiscount = ((variant.price.base_price - variant.price.sale_price) / variant.price.base_price) * 100;
      if (calculatedDiscount > 0) {
        discountPercentage = String(Math.round(calculatedDiscount));
      }
    } else if (variant.price?.discount_percentage !== undefined && variant.price?.discount_percentage !== null && variant.price.discount_percentage > 0) {
      discountPercentage = String(variant.price.discount_percentage);
    }

    setDealForm({
      is_deal: variant.deal_info?.is_deal || false,
      deal_discount_percentage: discountPercentage,
      deal_quantity: dealQuantityDisplay,
      max_purchase_per_user: variant.deal_info?.max_purchase_per_user !== undefined && variant.deal_info?.max_purchase_per_user !== null
        ? String(variant.deal_info.max_purchase_per_user)
        : '',
      deal_start_date: variant.deal_info?.deal_start_date ? formatDateForInput(variant.deal_info.deal_start_date) : '',
      deal_end_date: variant.deal_info?.deal_end_date ? formatDateForInput(variant.deal_info.deal_end_date) : '',
      deal_title: variant.deal_info?.deal_title || '',
      deal_description: variant.deal_info?.deal_description || ''
    });
  };

  const closeDealModal = () => {
    setDealModal({
      isOpen: false,
      productId: null,
      variant: null
    });
    resetDealForm();
  };

  const handleDealFieldChange = (field: keyof DealFormState, value: string | boolean) => {
    setDealForm(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const saveDealInformation = async () => {
    if (!dealModal.variant || !dealModal.productId) return;

    try {
      setSavingDeal(true);
      const token = localStorage.getItem('admin_token');
      const discount = parseFloat(dealForm.deal_discount_percentage) || 0;
      // Convert empty string to -1 for unlimited, otherwise parse the number
      const rawDealQuantity = dealForm.deal_quantity.trim() === '' ? -1 : parseInt(dealForm.deal_quantity, 10);
      const dealQuantity = Number.isNaN(rawDealQuantity) ? -1 : rawDealQuantity;
      const maxPerUser = dealForm.max_purchase_per_user.trim() === ''
        ? (dealModal.variant.deal_info?.max_purchase_per_user || 1)
        : (parseInt(dealForm.max_purchase_per_user, 10) || 1);

      const baseDealInfo = dealModal.variant.deal_info || {
        is_deal: false,
        deal_sold: 0,
        deal_type: 'limited_time',
        max_purchase_per_user: 1,
      };

      const dealInfoPayload: any = {
        ...baseDealInfo,
        is_deal: dealForm.is_deal,
        deal_discount_percentage: discount > 0 ? discount : null,
        deal_quantity: dealQuantity,
        max_purchase_per_user: maxPerUser,
        deal_title: dealForm.deal_title || null,
        deal_description: dealForm.deal_description || null,
        deal_start_date: dealForm.deal_start_date ? new Date(dealForm.deal_start_date).toISOString() : null,
        deal_end_date: dealForm.deal_end_date ? new Date(dealForm.deal_end_date).toISOString() : null,
      };

      const pricePayload = {
        base_price: dealModal.variant.price?.base_price || 0,
        sale_price: dealModal.variant.price?.sale_price || 0,
        discount_percentage: dealModal.variant.price?.discount_percentage || 0,
      };

      if (dealForm.is_deal && discount > 0 && pricePayload.base_price > 0) {
        if (baseDealInfo.original_sale_price === undefined || baseDealInfo.original_sale_price === null) {
          dealInfoPayload.original_sale_price = dealModal.variant.price?.sale_price ?? null;
          dealInfoPayload.original_discount_percentage = dealModal.variant.price?.discount_percentage ?? null;
        } else {
          dealInfoPayload.original_sale_price = baseDealInfo.original_sale_price;
          dealInfoPayload.original_discount_percentage = baseDealInfo.original_discount_percentage ?? null;
        }

        const discountAmount = (pricePayload.base_price * discount) / 100;
        pricePayload.sale_price = Math.round(Math.max(0, pricePayload.base_price - discountAmount));
        pricePayload.discount_percentage = Math.round(discount);
      } else if (!dealForm.is_deal) {
        if (baseDealInfo.original_sale_price !== undefined && baseDealInfo.original_sale_price !== null) {
          pricePayload.sale_price = baseDealInfo.original_sale_price;
          pricePayload.discount_percentage = baseDealInfo.original_discount_percentage || 0;
        } else {
          pricePayload.sale_price = 0;
          pricePayload.discount_percentage = 0;
        }
        dealInfoPayload.original_sale_price = baseDealInfo.original_sale_price ?? null;
        dealInfoPayload.original_discount_percentage = baseDealInfo.original_discount_percentage ?? null;
      }

      const endpoint = `/lmd/api/v1/retail/products/${dealModal.productId}/variants/${dealModal.variant._id}`;
      const response = await apiRequest<any>(endpoint, {
        method: 'PUT',
        body: JSON.stringify({
          deal_info: dealInfoPayload,
          price: pricePayload,
        }),
      });

      if (!response.success) {
        throw new Error(response.message || 'Failed to update deal information');
      }

      const updatedVariant = response.data?.variant || response.data || response;

      if (!updatedVariant || !updatedVariant._id) {
        throw new Error('Unexpected response while updating deal info');
      }

      setProducts(prevProducts => prevProducts.map(product => {
        if (product._id !== dealModal.productId) return product;
        return {
          ...product,
          variants: product.variants?.map(variant =>
            variant._id === updatedVariant._id ? { ...variant, ...updatedVariant } : variant
          ) || [],
        };
      }));

      setSuccess('Deal information updated successfully');
      closeDealModal();
    } catch (error) {
      console.error('Error updating deal info:', error);
      setError(error instanceof Error ? error.message : 'Failed to update deal information');
    } finally {
      setSavingDeal(false);
    }
  };

  const updateFlags = async () => {
    if (!flagsEditModal.product) return;

    setUpdatingFlags(true);
    try {
      const endpoint = `/lmd/api/v1/retail/products/${flagsEditModal.product._id}`;
      const response = await apiRequest<any>(endpoint, {
        method: 'PUT',
        body: JSON.stringify({
          is_featured: flags.is_featured,
          is_best_seller: flags.is_best_seller,
          is_new_arrival: flags.is_new_arrival,
          is_popular: flags.is_popular,
          is_trending: flags.is_trending,
          is_recommended: flags.is_recommended
        }),
      });

      if (response.success) {
        // Update the product in the products list
        setProducts(products.map(p =>
          p._id === flagsEditModal.product!._id
            ? {
              ...p,
              is_featured: flags.is_featured,
              is_best_seller: flags.is_best_seller,
              is_new_arrival: flags.is_new_arrival,
              is_popular: flags.is_popular,
              is_trending: flags.is_trending,
              is_recommended: flags.is_recommended
            }
            : p
        ));

        setSuccess('Flags updated successfully');
        closeFlagsEditModal();
      }
    } catch (error) {
      console.error('Error updating flags:', error);
      setError(error instanceof Error ? error.message : 'Failed to update flags. Please try again.');
    } finally {
      setUpdatingFlags(false);
    }
  };

  const updateStock = async () => {
    if (!stockUpdateModal.variant || !stockQuantity) return;

    setUpdatingStock(true);
    try {
      // Find the product that contains this variant to get the product ID
      const product = products.find(p => p.variants?.some(v => v._id === stockUpdateModal.variant!._id));
      if (!product) {
        throw new Error('Product not found for this variant');
      }
      
      const endpoint = `/lmd/api/v1/retail/products/${product._id}/variants/${stockUpdateModal.variant._id}/stock`;
      const response = await apiRequest<any>(endpoint, {
        method: 'PATCH',
        body: JSON.stringify({
          quantity: parseInt(stockQuantity),
          type: stockUpdateModal.type
        }),
      });

      if (response.success) {
        const updatedVariant = response.data;
        
        // Update the variant in the products list
        setProducts(products.map(p => ({
          ...p,
          variants: p.variants?.map(v =>
            v._id === stockUpdateModal.variant!._id
              ? { ...v, ...updatedVariant.data }
              : v
          ) || []
        })));

        setSuccess('Stock updated successfully');
        closeStockUpdateModal();
      } else {
        throw new Error('Failed to update stock');
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      setError('Failed to update stock. Please try again.');
    } finally {
      setUpdatingStock(false);
    }
  };

  // Since backend handles filtering now, we can use products directly
  // Only apply client-side filtering for brand filter (if backend doesn't support it yet)
  const filteredProducts = products.filter(product => {
    // Only apply brand filter on frontend if backend doesn't support it
    const matchesBrand = brandFilter === 'all' ||
      (brandFilter === 'no-brand' ? !product.brand : (product.brand && product.brand.name && product.brand.name.toLowerCase().includes(brandFilter.toLowerCase())));
    return matchesBrand;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'out_of_stock': return 'bg-red-100 text-red-800';
      case 'sold_out': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-600';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStockStatusColor = (variant: ProductVariant) => {
    if (variant.stock.quantity === 0) return 'text-red-600';
    if (variant.is_low_stock) return 'text-yellow-600';
    return 'text-green-600';
  };

  // Helper function to get product price from first variant
  const getProductPrice = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      const firstVariant = product.variants[0];
      return {
        base_price: firstVariant.price?.base_price || 0,
        sale_price: firstVariant.price?.sale_price,
        discount_percentage: firstVariant.price?.discount_percentage
      };
    }
    return { base_price: 0, sale_price: undefined, discount_percentage: undefined };
  };

  // Helper function to get total stock from all variants
  const getProductTotalStock = (product: Product) => {
    if (product.variants && product.variants.length > 0) {
      return product.variants.reduce((total, variant) => {
        return total + (variant.stock?.quantity || 0);
      }, 0);
    }
    return 0;
  };

  // Helper function to get stock status color for product
  const getProductStockStatusColor = (product: Product) => {
    const totalStock = getProductTotalStock(product);
    if (totalStock === 0) return 'text-red-600';

    // Check if any variant has low stock
    if (product.variants && product.variants.some(variant => variant.is_low_stock)) {
      return 'text-yellow-600';
    }

    return 'text-green-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (error) {
    if (error.includes('No vendor store found')) {
      return (
        <div className="text-center py-12">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No Vendor Store Found</h3>
          <p className="mt-1 text-sm text-gray-500">
            You need to create a vendor store before you can manage products.
          </p>
          <div className="mt-6">
            <Link
              href="/seller/profile"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Create Vendor Store
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="text-center py-12">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading products</h3>
        <p className="mt-1 text-sm text-gray-500">{error}</p>
        <div className="mt-6">
          <button
            onClick={fetchProducts}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 w-[100%] mx-auto">
      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 mr-2" />
            {success}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            {error}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-gray-600">Manage your product catalog and inventory</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full sm:w-auto">
          <Link
            href="/seller/products/add"
            className="flex-1 sm:flex-none justify-center inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Upload className="h-4 w-4 mr-2" />
            Add Property
          </Link>
          <Link
            href="/seller/products/add"
            className="flex-1 sm:flex-none justify-center inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Filters and Search -> Top Bar Desktop / Toggle Mobile */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">

          <div className="w-full md:flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
            />
          </div>

          <div className="w-full md:w-auto md:hidden grid grid-cols-1">
            <button
              onClick={() => setIsMobileFiltersOpen(true)}
              className="justify-center inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none"
            >
              <Filter className="mr-2 h-4 w-4 text-gray-500" />
              Filters
            </button>
          </div>

          <div className="hidden md:flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 bg-white"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="sold_out">Sold Out</option>
              <option value="expired">Expired</option>
              <option value="draft">Draft</option>
            </select>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500 bg-white"
            >
              <option value="all">All Brands</option>
              {Array.from(new Set(products.map(p => p.brand?.name).filter(Boolean))).map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
              {products.some(p => !p.brand) && (
                <option value="no-brand">No Brand</option>
              )}
            </select>
            <button
              onClick={() => {
                setSearchTerm('');
                setDebouncedSearchTerm('');
                setStatusFilter('all');
                setBrandFilter('all');
              }}
              className="px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 whitespace-nowrap"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Filters Bottom Sheet */}
      {isMobileFiltersOpen && (
        <div className="md:hidden fixed inset-0 z-[100] flex flex-col justify-end">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-gray-900/50 transition-opacity"
            onClick={() => setIsMobileFiltersOpen(false)}
          ></div>

          {/* Bottom Sheet */}
          <div className="relative z-10 bg-white rounded-t-2xl shadow-xl w-full p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="p-2 -mr-2 text-gray-400 hover:text-gray-500"
              >
                <span className="sr-only">Close filters</span>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 bg-white"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="out_of_stock">Out of Stock</option>
                  <option value="sold_out">Sold Out</option>
                  <option value="expired">Expired</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500 bg-white"
                >
                  <option value="all">All Brands</option>
                  {Array.from(new Set(products.map(p => p.brand?.name).filter(Boolean))).map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                  {products.some(p => !p.brand) && (
                    <option value="no-brand">No Brand</option>
                  )}
                </select>
              </div>
            </div>

            <div className="mt-8 flex gap-3">
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setBrandFilter('all');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Clear All
              </button>
              <button
                onClick={() => setIsMobileFiltersOpen(false)}
                className="flex-1 px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Actions */}
      {selectedProducts.length > 0 && (
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {selectedProducts.length} product(s) selected
            </span>
            <div className="flex space-x-2">
              <button
                onClick={() => handleBulkAction('activate')}
                className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded hover:bg-green-200"
              >
                Activate
              </button>
              <button
                onClick={() => handleBulkAction('deactivate')}
                className="px-3 py-1 text-sm bg-gray-100 text-gray-800 rounded hover:bg-gray-200"
              >
                Deactivate
              </button>
              <button
                onClick={() => handleBulkAction('delete')}
                className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Products Table (Desktop Only) */}
      <div className="hidden md:block bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedProducts(products.map(p => p._id));
                      } else {
                        setSelectedProducts([]);
                      }
                    }}
                    checked={selectedProducts.length === products.length && products.length > 0}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Flags
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  HSN Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <React.Fragment key={product._id}>
                  <tr className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedProducts([...selectedProducts, product._id]);
                          } else {
                            setSelectedProducts(selectedProducts.filter(id => id !== product._id));
                          }
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="flex items-start gap-4 w-full">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img
                            className="h-10 w-10 rounded-lg object-cover"
                            src={product.images.find(img => img.is_primary)?.url || product.images[0]?.url || '/placeholder.png'}
                            alt={product.name}
                          />
                        </div>
                        <div className="flex-1 min-w-80">
                          <div className="text-sm font-medium text-gray-900 break-words">
                            {product.name}
                          </div>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${product.brand?.name
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-600'
                              }`}>
                              {product.brand?.name || 'No Brand'}
                            </span>
                            {product.product_type === 'event_ticket' &&
                              product.timing?.is_recurring &&
                              product.timing?.recurring_pattern === 'daily' && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                  Occurs Daily
                                </span>
                              )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.category?.name} / {product.subcategory?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {(() => {
                        const price = getProductPrice(product);
                        return (
                          <>
                            <div className="text-sm text-gray-900">₹{price.base_price}</div>
                            {price.sale_price && (
                              <div className="text-sm text-green-600">₹{price.sale_price}</div>
                            )}
                          </>
                        );
                      })()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className={`font-medium ${getProductStockStatusColor(product)}`}>
                        {getProductTotalStock(product)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(product.status)}`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start justify-between gap-2 min-w-[120px]">
                        <div className="flex flex-wrap gap-1 flex-1">
                          {product.is_featured && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-yellow-100 text-yellow-800">
                              Featured
                            </span>
                          )}
                          {product.is_best_seller && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-100 text-green-800">
                              Best Seller
                            </span>
                          )}
                          {product.is_new_arrival && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800">
                              New
                            </span>
                          )}
                          {product.is_popular && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-purple-100 text-purple-800">
                              Popular
                            </span>
                          )}
                          {product.is_trending && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-orange-100 text-orange-800">
                              Trending
                            </span>
                          )}
                          {product.is_recommended && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-pink-100 text-pink-800">
                              Recommended
                            </span>
                          )}
                          {!product.is_featured && !product.is_best_seller && !product.is_new_arrival &&
                            !product.is_popular && !product.is_trending && !product.is_recommended && (
                              <span className="text-[10px] text-gray-400">No flags</span>
                            )}
                        </div>
                        <button
                          onClick={() => openFlagsEditModal(product)}
                          className="text-blue-600 hover:text-blue-900 flex-shrink-0 mt-0.5"
                          title="Edit Flags"
                        >
                          <Settings className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.hsn_code || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => toggleProductExpansion(product._id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="View Variants"
                        >
                          <Layers className="h-4 w-4" />
                        </button>
                        <Link
                          href={`/seller/products/${product._id}`}
                          className="text-green-600 hover:text-green-900"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          href={`/seller/products/${product._id}/edit`}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit Product"
                        >
                          <Edit className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => handleDeleteProduct(product._id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Variants Section */}
                  {expandedProducts.includes(product._id) && (
                    <tr>
                      <td colSpan={9} className="px-6 py-4 bg-gray-50">
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium text-gray-900">Product Variants</h4>
                            <Link
                              href={`/seller/variants/add?productId=${product._id}`}
                              className="inline-flex items-center px-3 py-1 text-sm bg-green-100 text-green-800 rounded hover:bg-green-200"
                            >
                              <Plus className="h-3 w-3 mr-1" />
                              Add Variant
                            </Link>
                          </div>

                          {product.variants && product.variants.length > 0 ? (
                            <div className="overflow-x-auto">
                              <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-white">
                                  <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Variant</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Deal</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time Slot</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                  </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                  {product.variants.map((variant) => (
                                    <tr key={variant._id} className="hover:bg-gray-50">
                                      <td className="px-4 py-2 text-sm text-gray-900">{variant.sku}</td>
                                      <td className="px-4 py-2 text-sm text-gray-900">
                                        <div>
                                          <div className="font-medium">{variant.variant_name}</div>
                                          <div className="text-xs text-gray-500">
                                            {variant.attributes.map(attr => `${attr.name}: ${attr.value}`).join(', ')}
                                          </div>
                                        </div>
                                      </td>
                                      <td className="px-4 py-2 text-sm text-gray-900">
                                        <div>₹{variant.price?.base_price || 0}</div>
                                        {variant.price?.sale_price && (
                                          <div className="text-xs text-green-600">₹{variant.price.sale_price}</div>
                                        )}
                                      </td>
                                      <td className="px-4 py-2 text-sm">
                                        <div className={`font-medium ${getStockStatusColor(variant)}`}>
                                          {variant.available_quantity || variant.stock?.quantity || 0}
                                        </div>
                                        {variant.is_low_stock && (
                                          <div className="text-xs text-yellow-600 flex items-center">
                                            <AlertTriangle className="h-3 w-3 mr-1" />
                                            Low Stock
                                          </div>
                                        )}
                                      </td>
                                      <td className="px-4 py-2 text-sm">
                                        <div className="space-y-1">
                                          {variant.deal_info?.is_deal ? (
                                            <>
                                              <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800">
                                                Active deal
                                              </span>
                                              {variant.deal_info?.deal_discount_percentage && (
                                                <div className="text-xs text-green-700 font-semibold">
                                                  {variant.deal_info.deal_discount_percentage}% off
                                                </div>
                                              )}
                                              {variant.price?.sale_price ? (
                                                <div className="text-xs text-gray-700">
                                                  Deal price: ₹{variant.price.sale_price}
                                                </div>
                                              ) : null}
                                              {variant.deal_info?.deal_end_date && (
                                                <div className="text-[11px] text-gray-500">
                                                  Ends {formatDealDisplayDate(variant.deal_info?.deal_end_date)}
                                                </div>
                                              )}
                                            </>
                                          ) : (
                                            <span className="text-xs text-gray-400">No active deal</span>
                                          )}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => openDealModal(product._id, variant)}
                                          className="mt-2 inline-flex items-center px-2 py-1 text-xs font-medium text-blue-700 bg-blue-50 rounded hover:bg-blue-100"
                                        >
                                          Make Great Deals Today
                                        </button>
                                      </td>
                                      <td className="px-4 py-2 text-sm text-gray-900">
                                        {variant.time_slot ? (
                                          <div className="space-y-1">
                                            {variant.time_slot.date && (
                                              <div className="text-xs font-medium">
                                                {new Date(variant.time_slot.date).toLocaleDateString()}
                                              </div>
                                            )}
                                            {(variant.time_slot.start_time || variant.time_slot.end_time) && (
                                              <div className="text-xs text-gray-600">
                                                {variant.time_slot.start_time || '--'} - {variant.time_slot.end_time || '--'}
                                              </div>
                                            )}
                                            {variant.time_slot.max_capacity && (
                                              <div className="text-xs text-gray-600">
                                                {variant.time_slot.current_bookings || 0} / {variant.time_slot.max_capacity} booked
                                              </div>
                                            )}
                                            {!variant.time_slot.is_available && (
                                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                                Unavailable
                                              </span>
                                            )}
                                          </div>
                                        ) : (
                                          <span className="text-xs text-gray-400">No time slot</span>
                                        )}
                                      </td>
                                      <td className="px-4 py-2 text-sm">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(variant.status)}`}>
                                          {variant.status}
                                        </span>
                                      </td>
                                      <td className="px-4 py-2 text-sm font-medium">
                                        <div className="flex space-x-1">
                                          <button
                                            onClick={() => openStockUpdateModal(variant, 'add')}
                                            className="text-green-600 hover:text-green-900"
                                            title="Add Stock"
                                          >
                                            <TrendingUp className="h-3 w-3" />
                                          </button>
                                          <button
                                            onClick={() => openStockUpdateModal(variant, 'subtract')}
                                            className="text-red-600 hover:text-red-900"
                                            title="Subtract Stock"
                                          >
                                            <TrendingDown className="h-3 w-3" />
                                          </button>
                                          <button
                                            onClick={() => openStockUpdateModal(variant, 'set')}
                                            className="text-blue-600 hover:text-blue-900"
                                            title="Set Stock"
                                          >
                                            <Settings className="h-3 w-3" />
                                          </button>
                                          <Link
                                            href={`/seller/variants/${variant._id}/edit?productId=${product._id}`}
                                            className="text-blue-600 hover:text-blue-900"
                                            title="Edit Variant"
                                          >
                                            <Edit className="h-3 w-3" />
                                          </Link>
                                          <button
                                            onClick={() => handleDeleteVariant(variant._id, product._id)}
                                            className="text-red-600 hover:text-red-900"
                                            title="Delete Variant"
                                          >
                                            <Trash2 className="h-3 w-3" />
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="text-center py-4 text-gray-500">
                              No variants found. <Link href={`/seller/variants/add?productId=${product._id}`} className="text-blue-600 hover:text-blue-800">Add your first variant</Link>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Products List (Mobile Only) */}
      <div className="block md:hidden space-y-4">
        {/* Bulk select all for mobile */}
        {products.length > 0 && (
          <div className="bg-white p-3 rounded-lg shadow flex items-center gap-2 border border-gray-100">
            <input
              type="checkbox"
              onChange={(e) => {
                if (e.target.checked) {
                  setSelectedProducts(products.map(p => p._id));
                } else {
                  setSelectedProducts([]);
                }
              }}
              checked={selectedProducts.length === products.length && products.length > 0}
              id="selectAllMobile"
            />
            <label htmlFor="selectAllMobile" className="text-sm font-medium text-gray-700">Select All Products</label>
          </div>
        )}

        {filteredProducts.map((product) => (
          <div key={`mobile-${product._id}`} className="bg-white rounded-lg shadow p-4 space-y-4 border border-gray-100">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                <input
                  type="checkbox"
                  checked={selectedProducts.includes(product._id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedProducts([...selectedProducts, product._id]);
                    } else {
                      setSelectedProducts(selectedProducts.filter(id => id !== product._id));
                    }
                  }}
                  className="mt-1 flex-shrink-0"
                />
                <div className="flex flex-col pr-2">
                  <div className="text-sm font-bold text-gray-900 line-clamp-2">{product.name}</div>
                  <div className="text-xs text-gray-500 mt-1">{product.category?.name} {product.subcategory?.name ? `/ ${product.subcategory.name}` : ''}</div>
                  <div className="text-xs text-gray-500 mt-1 break-all">HSN: {product.hsn_code || '-'}</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className={`inline-flex px-2 py-0.5 text-[10px] font-semibold rounded-full ${getStatusColor(product.status)}`}>
                      {product.status}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${product.brand?.name
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-gray-100 text-gray-600'
                      }`}>
                      {product.brand?.name || 'No Brand'}
                    </span>

                    {/* Product Flags */}
                    {product.is_featured && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-yellow-100 text-yellow-800">
                        Featured
                      </span>
                    )}
                    {product.is_best_seller && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-100 text-green-800">
                        Best Seller
                      </span>
                    )}
                    {product.is_new_arrival && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-100 text-blue-800">
                        New
                      </span>
                    )}
                    {product.is_popular && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-purple-100 text-purple-800">
                        Popular
                      </span>
                    )}
                    {product.is_trending && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-orange-100 text-orange-800">
                        Trending
                      </span>
                    )}
                    {product.is_recommended && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-pink-100 text-pink-800">
                        Recommended
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex-shrink-0 h-16 w-16">
                <img
                  className="h-16 w-16 rounded-lg object-cover border border-gray-200"
                  src={product.images.find(img => img.is_primary)?.url || product.images[0]?.url || '/placeholder.png'}
                  alt={product.name}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm border-t border-gray-100 pt-3">
              <div>
                <div className="text-xs text-gray-500 mb-1">Price</div>
                {(() => {
                  const price = getProductPrice(product);
                  return (
                    <div className="font-medium">
                      <span className={price.sale_price ? 'line-through text-gray-400 text-xs mr-1' : ''}>₹{price.base_price}</span>
                      {price.sale_price && <span className="text-green-600">₹{price.sale_price}</span>}
                    </div>
                  );
                })()}
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Total Stock</div>
                <div className={`font-medium ${getProductStockStatusColor(product)}`}>
                  {getProductTotalStock(product)} units
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-gray-100 pt-3">
              <button
                onClick={() => toggleProductExpansion(product._id)}
                className="text-sm text-blue-600 font-medium flex items-center"
              >
                <Layers className="h-4 w-4 mr-1" />
                {expandedProducts.includes(product._id) ? 'Hide Variants' : 'Show Variants'}
              </button>
              <div className="flex space-x-3">
                <button onClick={() => openFlagsEditModal(product)} className="text-blue-600 hover:text-blue-900" title="Edit Flags">
                  <Settings className="h-4 w-4" />
                </button>
                <Link href={`/seller/products/${product._id}`} className="text-blue-600 hover:text-blue-900" title="View Details">
                  <Eye className="h-4 w-4" />
                </Link>
                <Link href={`/seller/products/edit/${product._id}`} className="text-green-600 hover:text-green-900" title="Edit Product">
                  <Edit className="h-4 w-4" />
                </Link>
                <button onClick={() => handleDeleteProduct(product._id)} className="text-red-600 hover:text-red-900" title="Delete Product">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Mobile Variants expansion */}
            {expandedProducts.includes(product._id) && (
              <div className="mt-3 bg-gray-50 rounded-lg p-3 space-y-3">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-gray-700">Variants ({product.variants?.length || 0})</span>
                  <Link
                    href={`/seller/variants/add?productId=${product._id}`}
                    className="inline-flex items-center px-2 py-1 text-[10px] bg-green-100 text-green-800 rounded hover:bg-green-200"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    New
                  </Link>
                </div>
                {product.variants?.length ? product.variants.map((variant) => (
                  <div key={`mobile-var-${variant._id}`} className="bg-white p-3 rounded border border-gray-200 text-sm shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1 pr-2">
                        <span className="font-medium text-gray-900 block">{variant.variant_name}</span>
                        <span className="text-xs text-gray-500">SKU: {variant.sku}</span>
                      </div>
                      <div className="text-right">
                        <div className={`text-xs font-medium ${getStockStatusColor(variant)}`}>Stock: {variant.available_quantity || variant.stock?.quantity || 0}</div>
                        <span className={`inline-flex px-1.5 py-0.5 mt-1 text-[10px] font-semibold rounded-full ${getStatusColor(variant.status)}`}>
                          {variant.status}
                        </span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center mt-2 border-t border-gray-100 pt-2">
                      <div className="flex flex-col">
                        <span className="text-gray-900 font-medium">₹{variant.price?.sale_price || variant.price?.base_price}</span>
                        {variant.deal_info?.is_deal && (
                          <span className="text-[10px] text-orange-600 font-medium tracking-tight">Deal Active</span>
                        )}
                      </div>
                      <div className="flex space-x-3">
                        <button onClick={() => openDealModal(product._id, variant)} className="text-blue-600 hover:text-blue-800" title="Manage Deal"><Tag className="w-4 h-4" /></button>
                        <button onClick={() => openStockUpdateModal(variant, 'add')} className="text-green-600 hover:text-green-800" title="Update Stock"><TrendingUp className="w-4 h-4" /></button>
                        <Link href={`/seller/variants/${variant._id}/edit?productId=${product._id}`} className="text-blue-600 hover:text-blue-800" title="Edit Variant"><Edit className="w-4 h-4" /></Link>
                        <button onClick={() => handleDeleteVariant(variant._id, product._id)} className="text-red-600 hover:text-red-800"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-xs text-gray-500 text-center py-2">No variants found.</div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              disabled={pagination.page === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
              disabled={pagination.page === pagination.pages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing{' '}
                <span className="font-medium">
                  {pagination.total > 0 ? ((pagination.page - 1) * pagination.limit) + 1 : 0}
                </span>{' '}
                to{' '}
                <span className="font-medium">
                  {Math.min(pagination.page * pagination.limit, pagination.total)}
                </span>{' '}
                of{' '}
                <span className="font-medium">{pagination.total}</span>{' '}
                results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                {/* Previous button */}
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  disabled={pagination.page === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Previous</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </button>

                {/* First page */}
                {pagination.page > 3 && (
                  <>
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: 1 }))}
                      className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                    >
                      1
                    </button>
                    {pagination.page > 4 && (
                      <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                        ...
                      </span>
                    )}
                  </>
                )}

                {/* Pages around current page */}
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  let pageNum;
                  if (pagination.pages <= 5) {
                    pageNum = i + 1;
                  } else if (pagination.page <= 3) {
                    pageNum = i + 1;
                  } else if (pagination.page >= pagination.pages - 2) {
                    pageNum = pagination.pages - 4 + i;
                  } else {
                    pageNum = pagination.page - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${pageNum === pagination.page
                        ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                        : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                {/* Last page */}
                {pagination.page < pagination.pages - 2 && (
                  <>
                    {pagination.page < pagination.pages - 3 && (
                      <span className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                        ...
                      </span>
                    )}
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: pagination.pages }))}
                      className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
                    >
                      {pagination.pages}
                    </button>
                  </>
                )}

                {/* Next button */}
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.pages, prev.page + 1) }))}
                  disabled={pagination.page === pagination.pages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="sr-only">Next</span>
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Deal Management Modal */}
      {dealModal.isOpen && dealModal.variant && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 p-4 sm:p-0">
          <div className="relative top-4 sm:top-16 mx-auto p-5 border w-full max-w-xl shadow-lg rounded-md bg-white">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Quick Deal Controls</h3>
                <p className="text-sm text-gray-500">
                  {dealModal.variant.variant_name} &middot; SKU {dealModal.variant.sku}
                </p>
              </div>
              <button
                type="button"
                onClick={closeDealModal}
                className="text-gray-500 hover:text-gray-800"
              >
                <span aria-hidden="true">&times;</span>
                <span className="sr-only">Close</span>
              </button>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-900">Deal Status</p>
                  <p className="text-xs text-gray-500">
                    {dealForm.is_deal ? 'Customers will see deal pricing' : 'Deal is currently disabled'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDealFieldChange('is_deal', !dealForm.is_deal)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${dealForm.is_deal ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${dealForm.is_deal ? 'translate-x-6' : 'translate-x-1'
                      }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Deal Discount %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={dealForm.deal_discount_percentage}
                    onChange={(e) => handleDealFieldChange('deal_discount_percentage', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g. 20"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Applied on base price ₹{dealModal.variant.price?.base_price || 0}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Deal Quantity
                  </label>
                  <input
                    type="number"
                    min="-1"
                    value={dealForm.deal_quantity}
                    onChange={(e) => handleDealFieldChange('deal_quantity', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="-1 for unlimited"
                  />
                  <p className="text-xs text-gray-500 mt-1">Leave blank or enter -1 for unlimited</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Purchase / User
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={dealForm.max_purchase_per_user}
                    onChange={(e) => handleDealFieldChange('max_purchase_per_user', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Default 1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Deal Title
                  </label>
                  <input
                    type="text"
                    value={dealForm.deal_title}
                    onChange={(e) => handleDealFieldChange('deal_title', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Flash Sale 30% Off"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="datetime-local"
                    value={dealForm.deal_start_date}
                    onChange={(e) => handleDealFieldChange('deal_start_date', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                  <input
                    type="datetime-local"
                    value={dealForm.deal_end_date}
                    onChange={(e) => handleDealFieldChange('deal_end_date', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={dealForm.deal_description}
                  onChange={(e) => handleDealFieldChange('deal_description', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Share highlights, redemption rules or urgency copy"
                />
              </div>

              {(() => {
                const basePrice = dealModal.variant.price?.base_price || 0;
                const discountValue = parseFloat(dealForm.deal_discount_percentage) || 0;
                if (!dealForm.is_deal || !basePrice || !discountValue) return null;
                const previewPrice = Math.round(Math.max(0, basePrice - (basePrice * discountValue) / 100));
                return (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm font-semibold text-blue-900 mb-2">Deal Price Preview</p>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-600">Base: ₹{basePrice}</span>
                      <span className="text-gray-600">Discount: {discountValue}%</span>
                      <span className="text-green-700 font-semibold">Deal Price: ₹{previewPrice}</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeDealModal}
                className="px-4 py-2 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveDealInformation}
                disabled={savingDeal}
                className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
              >
                {savingDeal ? 'Saving...' : 'Save Deal'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stock Update Modal */}
      {stockUpdateModal.isOpen && stockUpdateModal.variant && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 p-4 sm:p-0">
          <div className="relative top-4 sm:top-20 mx-auto p-5 border w-full sm:w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Update Stock - {stockUpdateModal.variant.variant_name}
              </h3>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  Current Stock: <span className="font-medium">{stockUpdateModal.variant.stock?.quantity || 0}</span>
                </p>
                <p className="text-sm text-gray-600">
                  Available: <span className="font-medium">{stockUpdateModal.variant.available_quantity || 0}</span>
                </p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {stockUpdateModal.type === 'add' ? 'Add Quantity' :
                    stockUpdateModal.type === 'subtract' ? 'Subtract Quantity' : 'Set Quantity'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter quantity"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={closeStockUpdateModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  disabled={updatingStock}
                >
                  Cancel
                </button>
                <button
                  onClick={updateStock}
                  disabled={!stockQuantity || updatingStock}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {updatingStock ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    'Update Stock'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Flags Edit Modal */}
      {flagsEditModal.isOpen && flagsEditModal.product && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 p-4 sm:p-0">
          <div className="relative top-4 sm:top-20 mx-auto p-5 border w-full sm:w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Edit Flags - {flagsEditModal.product.name}
              </h3>

              <div className="space-y-3 mb-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={flags.is_featured}
                    onChange={(e) => setFlags({ ...flags, is_featured: e.target.checked })}
                    className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Featured</span>
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                    Featured
                  </span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={flags.is_best_seller}
                    onChange={(e) => setFlags({ ...flags, is_best_seller: e.target.checked })}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Best Seller</span>
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Best Seller
                  </span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={flags.is_new_arrival}
                    onChange={(e) => setFlags({ ...flags, is_new_arrival: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">New Arrival</span>
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    New
                  </span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={flags.is_popular}
                    onChange={(e) => setFlags({ ...flags, is_popular: e.target.checked })}
                    className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Popular</span>
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                    Popular
                  </span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={flags.is_trending}
                    onChange={(e) => setFlags({ ...flags, is_trending: e.target.checked })}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Trending</span>
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                    Trending
                  </span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={flags.is_recommended}
                    onChange={(e) => setFlags({ ...flags, is_recommended: e.target.checked })}
                    className="h-4 w-4 text-pink-600 focus:ring-pink-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Recommended</span>
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-pink-100 text-pink-800">
                    Recommended
                  </span>
                </label>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={closeFlagsEditModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  disabled={updatingFlags}
                >
                  Cancel
                </button>
                <button
                  onClick={updateFlags}
                  disabled={updatingFlags}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50"
                >
                  {updatingFlags ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    'Update Flags'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredProducts.length === 0 && !loading && (
        <div className="text-center py-12">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No products found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchTerm || statusFilter !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by creating your first product.'
            }
          </p>
          {!searchTerm && statusFilter === 'all' && (
            <div className="mt-6">
              <Link
                href="/seller/products/add"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
} 