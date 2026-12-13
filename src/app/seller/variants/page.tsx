'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { API_CONFIG } from '@/config/api';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Package,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  MoreHorizontal,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  TrendingDown,
  BarChart3,
  Settings,
  RefreshCw,
  Plus as PlusIcon,
  Minus as MinusIcon,
  Save,
  Download,
  Upload,
  Calendar,
  Users,
  ShoppingCart,
  Tag
} from 'lucide-react';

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
  brand_id: string;
  brand: Brand;
  product_type?: string;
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
}

interface ProductVariant {
  _id: string;
  sku: string;
  variant_name: string;
  attributes: Array<{ name: string; value: string }>;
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
  status: 'active' | 'inactive' | 'out_of_stock' | 'sold_out' | 'expired';
  images: Array<{ url: string; is_primary: boolean }>;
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
  product_id: string | { _id: string; id?: string } | Product;
  createdAt: string;
  updatedAt: string;
  is_low_stock?: boolean;
  available_quantity?: number;
  is_deal_active?: boolean;
  is_deal_expired?: boolean;
  deal_quantity_remaining?: number;
  deal_sold_percentage?: number;
  deal_time_remaining?: number;
  deal_savings_amount?: number;
  stock_history?: Array<{
    date: string;
    quantity: number;
    type: 'added' | 'removed' | 'reserved' | 'released';
    reason?: string;
  }>;
}

interface StockUpdateData {
  variantId: string;
  quantity: number;
  type: 'add' | 'remove' | 'reserve' | 'release';
  reason?: string;
}

interface VariantsResponse {
  status: string;
  data: ProductVariant[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export default function VariantsPage() {
  const router = useRouter();

  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [filteredVariants, setFilteredVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [expandedVariant, setExpandedVariant] = useState<string | null>(null);
  const [deletingVariant, setDeletingVariant] = useState<string | null>(null);
  const [stockUpdateModal, setStockUpdateModal] = useState<{ open: boolean; variant: ProductVariant | null }>({ open: false, variant: null });
  const [stockHistoryModal, setStockHistoryModal] = useState<{ open: boolean; variant: ProductVariant | null }>({ open: false, variant: null });
  const [bulkStockUpdate, setBulkStockUpdate] = useState<{
    open: boolean;
    variants: ProductVariant[];
    type?: 'add' | 'remove';
    quantity?: number;
  }>({ open: false, variants: [] });
  const [selectedVariants, setSelectedVariants] = useState<string[]>([]);
  const [stockUpdateData, setStockUpdateData] = useState<StockUpdateData>({
    variantId: '',
    quantity: 0,
    type: 'add',
    reason: ''
  });
  const [updatingStock, setUpdatingStock] = useState(false);
  const [stockStats, setStockStats] = useState({
    totalVariants: 0,
    lowStockVariants: 0,
    outOfStockVariants: 0,
    totalValue: 0
  });
  const [showProductSelector, setShowProductSelector] = useState(false);
  const [products, setProducts] = useState<Array<{ _id: string; name: string; product_type: string; brand?: { name: string }; category?: { name: string } }>>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [productPage, setProductPage] = useState(1);
  const [productTotalPages, setProductTotalPages] = useState(1);
  const [productStatusFilter, setProductStatusFilter] = useState('all');
  const [productTypeFilter, setProductTypeFilter] = useState('hotel_booking');

  const fetchProducts = async (page = 1, search = '', status = 'all', type = 'hotel_booking') => {
    setLoadingProducts(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${API_CONFIG.ENDPOINTS.RETAIL.VENDOR_PROFILE}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch vendor profile');
      }

      const vendorData = await response.json();
      const vendorStoreId = vendorData.data?._id;

      if (!vendorStoreId) {
        throw new Error('No vendor store found');
      }

      // Build query parameters for pagination and filtering
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: '12', // Show 12 products per page for better performance
        sort: '-createdAt'
      });

      if (search.trim()) {
        queryParams.append('search', search.trim());
      }

      if (status !== 'all') {
        queryParams.append('status', status);
      }

      if (type !== 'all') {
        queryParams.append('product_type', type);
      }

      const productsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${API_CONFIG.ENDPOINTS.RETAIL.PRODUCTS_BY_VENDOR(vendorStoreId)}?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (productsResponse.ok) {
        const productsData = await productsResponse.json();
        const productsList = productsData.data?.products || productsData.data || [];

        // Handle pagination logic properly
        if (page === 1) {
          setProducts(productsList);
        } else {
          setProducts(prevProducts => [...prevProducts, ...productsList]);
        }

        // Handle pagination info
        if (productsData.pagination) {
          setProductTotalPages(productsData.pagination.pages || 1);
        } else {
          // If no pagination info, assume we've loaded all if less than limit
          setProductTotalPages(productsList.length < 12 ? page : page + 1);
        }
      } else {
        if (page === 1) {
          setProducts([]);
        }
        setProductTotalPages(page);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
      setProductTotalPages(1);
    } finally {
      setLoadingProducts(false);
    }
  };

  // Debounced search function
  useEffect(() => {
    if (!showProductSelector) return;

    const timeoutId = setTimeout(() => {
      setProductPage(1);
      setProducts([]);
      fetchProducts(1, productSearchTerm, productStatusFilter, productTypeFilter);
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [productSearchTerm, productStatusFilter, productTypeFilter, showProductSelector]);

  const handleLoadMoreProducts = () => {
    const nextPage = productPage + 1;
    setProductPage(nextPage);
    fetchProducts(nextPage, productSearchTerm, productStatusFilter, productTypeFilter);
  };

  const handleProductSelectorOpen = () => {
    setShowProductSelector(true);
    setProductPage(1);
    setProducts([]);
    setProductSearchTerm('');
    setProductStatusFilter('all');
    setProductTypeFilter('all');
    fetchProducts(1);
  };

  const fetchVariants = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('admin_token');

      // Build query parameters
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20', // Show more variants per page
        product_type: 'hotel_booking',
        sort: '-createdAt'
      });

      if (searchTerm) {
        queryParams.append('search', searchTerm);
      }

      if (statusFilter !== 'all') {
        queryParams.append('status', statusFilter);
      }

      if (stockFilter === 'low') {
        queryParams.append('inStock', 'true');
      } else if (stockFilter === 'out') {
        queryParams.append('inStock', 'false');
      }

      if (brandFilter !== 'all') {
        if (brandFilter === 'no-brand') {
          // Handle no-brand filtering on the frontend since backend doesn't support it
          // We'll filter after fetching
        } else {
          queryParams.append('brand', brandFilter);
        }
      }

      // Use the new vendor-specific endpoint
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}${API_CONFIG.ENDPOINTS.RETAIL.VENDOR_VARIANTS}?${queryParams}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch variants');
      }

      const data: VariantsResponse = await response.json();

      if (data.status === 'success') {
        setVariants(data.data);
        setTotalPages(data.pagination.pages);

        // Calculate stock stats
        const stats = {
          totalVariants: data.pagination.total,
          lowStockVariants: data.data.filter(v => v.is_low_stock).length,
          outOfStockVariants: data.data.filter(v => v.stock.quantity === 0).length,
          totalValue: data.data.reduce((sum, v) => sum + (v.price.base_price * v.stock.quantity), 0)
        };
        setStockStats(stats);
      } else {
        throw new Error('Failed to fetch variants');
      }
    } catch (error) {
      console.error('Error fetching variants:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch variants');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVariants();
  }, [currentPage, searchTerm, statusFilter, stockFilter, brandFilter]);

  useEffect(() => {
    // Apply client-side filtering for "no-brand" case
    if (brandFilter === 'no-brand') {
      const filtered = variants.filter(variant => !getVariantBrand(variant));
      setFilteredVariants(filtered);
    } else {
      setFilteredVariants(variants);
    }
  }, [variants, brandFilter]);

  useEffect(() => {
    // Calculate stock statistics
    const stats = {
      totalVariants: variants.length,
      lowStockVariants: variants.filter(v => v.is_low_stock).length,
      outOfStockVariants: variants.filter(v => v.stock.quantity === 0).length,
      totalValue: variants.reduce((sum, v) => sum + (v.stock.quantity * v.price.base_price), 0)
    };
    setStockStats(stats);
  }, [variants]);

  const handleStockUpdate = async () => {
    if (!stockUpdateData.quantity || stockUpdateData.quantity <= 0) return;

    setUpdatingStock(true);
    try {
      const token = localStorage.getItem('admin_token');
      const variant = variants.find(v => v._id === stockUpdateData.variantId);
      if (!variant) throw new Error('Variant not found');

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${variant.product_id}/variants/${stockUpdateData.variantId}/stock`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            quantity: stockUpdateData.quantity,
            type: stockUpdateData.type,
            reason: stockUpdateData.reason
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update stock');
      }

      // Refresh variants data
      await fetchVariants();
      setStockUpdateModal({ open: false, variant: null });
      setStockUpdateData({ variantId: '', quantity: 0, type: 'add', reason: '' });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUpdatingStock(false);
    }
  };

  const handleBulkStockUpdate = async (type: 'add' | 'remove', quantity: number) => {
    if (!quantity || quantity <= 0 || selectedVariants.length === 0) return;

    setUpdatingStock(true);
    try {
      const token = localStorage.getItem('admin_token');

      for (const variantId of selectedVariants) {
        const variant = variants.find(v => v._id === variantId);
        if (!variant) continue;

        await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${variant.product_id}/variants/${variantId}/stock`,
          {
            method: 'PATCH',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              quantity: quantity,
              type: type,
              reason: `Bulk ${type} operation`
            }),
          }
        );
      }

      await fetchVariants();
      setBulkStockUpdate({ open: false, variants: [] });
      setSelectedVariants([]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUpdatingStock(false);
    }
  };

  const toggleVariantSelection = (variantId: string) => {
    setSelectedVariants(prev =>
      prev.includes(variantId)
        ? prev.filter(id => id !== variantId)
        : [...prev, variantId]
    );
  };

  const selectAllVariants = () => {
    setSelectedVariants(variants.map(v => v._id));
  };

  const deselectAllVariants = () => {
    setSelectedVariants([]);
  };

  const handleDeleteVariant = async (variantId: string) => {
    if (!confirm('Are you sure you want to delete this variant?')) return;

    setDeletingVariant(variantId);
    try {
      const token = localStorage.getItem('admin_token');
      // For delete, we need to get the product ID from the variant
      const variant = variants.find(v => v._id === variantId);
      if (!variant) {
        throw new Error('Variant not found');
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${variant.product_id}/variants/${variantId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete variant');
      }

      setVariants(variants.filter(v => v._id !== variantId));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setDeletingVariant(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'inactive':
        return <XCircle className="h-4 w-4 text-gray-500" />;
      case 'out_of_stock':
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'sold_out':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'expired':
        return <Clock className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'out_of_stock':
        return 'bg-orange-100 text-orange-800';
      case 'sold_out':
        return 'bg-red-100 text-red-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'INR',
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Format date and time in IST timezone for display
  // The date coming from backend is in UTC, but we want to display it in IST
  const formatDateTimeIST = (dateString: string | Date) => {
    if (!dateString) return '';
    const date = new Date(dateString);

    // Convert UTC date to IST for display
    // toLocaleString with Asia/Kolkata timezone will automatically handle the conversion
    return date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Format date only in IST timezone
  const formatDateIST = (dateString: string | Date) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  // Helper function to get brand name from variant's product
  const getVariantBrand = (variant: ProductVariant): string => {
    if (typeof variant.product_id === 'object' && 'brand' in variant.product_id) {
      const brand = variant.product_id.brand;
      if (typeof brand === 'string') {
        return brand;
      } else if (brand && typeof brand === 'object' && 'name' in brand) {
        return brand.name;
      }
    }
    return '';
  };

  // Helper function to check if variant's product is a daily recurring event
  const isDailyRecurringEvent = (variant: ProductVariant): boolean => {
    if (typeof variant.product_id === 'object' && 'product_type' in variant.product_id) {
      const product = variant.product_id as Product;
      return product.product_type === 'event_ticket' &&
        product.timing?.is_recurring === true &&
        product.timing?.recurring_pattern === 'daily';
    }
    return false;
  };

  if (loading && variants.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6 relative">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Variants</h1>
          <p className="text-gray-600">Manage your product variants and inventory</p>
        </div>
        <div className="fixed lg:relative bottom-4 right-4 lg:bottom-auto lg:right-auto flex flex-col lg:flex-row gap-2 z-50 lg:z-auto items-end lg:items-center">
          {selectedVariants.length > 0 && (
            <>
              <button
                onClick={() => setBulkStockUpdate({ open: true, variants: variants.filter(v => selectedVariants.includes(v._id)) })}
                className="bg-green-600 text-white px-4 py-3 lg:py-2 rounded-lg lg:rounded-lg rounded-full lg:rounded shadow-lg lg:shadow-none flex items-center gap-2 hover:bg-green-700 transition-all font-medium text-sm"
              >
                <PlusIcon className="h-5 w-5 lg:h-4 lg:w-4" />
                <span className="lg:inline">Bulk Add ({selectedVariants.length})</span>
              </button>
              <button
                onClick={() => setBulkStockUpdate({ open: true, variants: variants.filter(v => selectedVariants.includes(v._id)) })}
                className="bg-red-600 text-white px-4 py-3 lg:py-2 rounded-lg lg:rounded-lg rounded-full lg:rounded shadow-lg lg:shadow-none flex items-center gap-2 hover:bg-red-700 transition-all font-medium text-sm"
              >
                <MinusIcon className="h-5 w-5 lg:h-4 lg:w-4" />
                <span className="lg:inline">Bulk Remove ({selectedVariants.length})</span>
              </button>
            </>
          )}
          {!showProductSelector && (
            <button
              onClick={handleProductSelectorOpen}
              className="bg-blue-600 text-white px-4 py-3 lg:py-2 rounded-lg lg:rounded-lg rounded-full lg:rounded shadow-lg lg:shadow-none flex items-center gap-2 hover:bg-blue-700 transition-all font-medium text-sm"
            >
              <Plus className="h-5 w-5 lg:h-4 lg:w-4" />
              <span className={selectedVariants.length > 0 ? "hidden lg:inline" : ""}>Add Variant</span>
            </button>
          )}
        </div>
      </div>

      {/* Stock Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Variants</p>
              <p className="text-2xl font-bold text-gray-900">{stockStats.totalVariants}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Low Stock</p>
              <p className="text-2xl font-bold text-orange-600">{stockStats.lowStockVariants}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">{stockStats.outOfStockVariants}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-green-600">
                ₹{stockStats.totalValue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search and Filter Toggle */}
      <div className="lg:hidden flex gap-2 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search variants..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
        </div>
        <button
          onClick={() => setShowMobileFilters(true)}
          className="bg-white border border-gray-300 text-gray-700 px-4 py-3 rounded-lg flex items-center justify-center gap-2 font-medium shadow-sm hover:bg-gray-50 flex-shrink-0"
        >
          <Filter className="h-5 w-5" />
          <span className="hidden sm:inline">Filters</span>
        </button>
      </div>

      {/* Desktop Filters */}
      <div className="hidden lg:block bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search variants, brands..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="sold_out">Sold Out</option>
              <option value="expired">Expired</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Stock</option>
              <option value="low">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Brands</option>
              {Array.from(new Set(variants.map(v => getVariantBrand(v)).filter(Boolean))).map(brand => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
              {variants.some(v => !getVariantBrand(v)) && (
                <option value="no-brand">No Brand</option>
              )}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setStockFilter('all');
                setBrandFilter('all');
                setCurrentPage(1);
              }}
              className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 font-medium"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Filters Bottom Sheet */}
      {showMobileFilters && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex flex-col justify-end lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowMobileFilters(false);
          }}
        >
          <div className="bg-white w-full rounded-t-2xl p-6 pb-8 max-h-[85vh] overflow-y-auto animate-slide-up shadow-2xl">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="out_of_stock">Out of Stock</option>
                  <option value="sold_out">Sold Out</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Stock</label>
                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                >
                  <option value="all">All Stock</option>
                  <option value="low">Low Stock</option>
                  <option value="out">Out of Stock</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Brand</label>
                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
                >
                  <option value="all">All Brands</option>
                  {Array.from(new Set(variants.map(v => getVariantBrand(v)).filter(Boolean))).map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                  {variants.some(v => !getVariantBrand(v)) && (
                    <option value="no-brand">No Brand</option>
                  )}
                </select>
              </div>

              <div className="flex gap-3 mt-4 pt-4 border-t">
                <button
                  onClick={() => {
                    setStatusFilter('all');
                    setStockFilter('all');
                    setBrandFilter('all');
                    setCurrentPage(1);
                    setShowMobileFilters(false);
                  }}
                  className="flex-1 bg-gray-100 text-gray-700 px-4 py-3 rounded-lg hover:bg-gray-200 font-medium"
                >
                  Clear All
                </button>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="flex-1 bg-blue-600 text-white rounded-lg px-4 py-3 font-medium shadow hover:bg-blue-700"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Product Selector Component */}
      {showProductSelector && (
        <div className="bg-white rounded-lg shadow mb-6">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Select Product for New Variant</h3>
                <p className="text-sm text-gray-600">Choose a product to add a new variant</p>
              </div>
              <button
                onClick={() => setShowProductSelector(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="p-6 border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search Products</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by product name..."
                    value={productSearchTerm}
                    onChange={(e) => setProductSearchTerm(e.target.value)}
                    className="pl-10 w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Type</label>
                <select
                  value={productTypeFilter}
                  onChange={(e) => setProductTypeFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Types</option>
                  <option value="hotel_booking">Hotel Booking</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={productStatusFilter}
                  onChange={(e) => setProductStatusFilter(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="p-6">
            {loadingProducts && products.length === 0 ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="ml-3 text-gray-600">Loading products...</span>
              </div>
            ) : (
              <>
                {products.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {products.map((product) => (
                        <button
                          key={product._id}
                          onClick={() => {
                            setShowProductSelector(false);
                            router.push(`/seller/variants/add?productId=${product._id}`);
                          }}
                          className="text-left p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-300 hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 group"
                        >
                          <div className="space-y-2">
                            <div className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                              {product.name}
                            </div>
                            <div className="flex flex-wrap gap-1">
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${product.product_type === 'retail' ? 'bg-blue-100 text-blue-800' :
                                product.product_type === 'movie_ticket' ? 'bg-purple-100 text-purple-800' :
                                  product.product_type === 'hotel_booking' ? 'bg-green-100 text-green-800' :
                                    product.product_type === 'buffet_ticket' ? 'bg-orange-100 text-orange-800' :
                                      product.product_type === 'event_ticket' ? 'bg-pink-100 text-pink-800' :
                                        'bg-gray-100 text-gray-800'
                                }`}>
                                {product.product_type?.replace('_', ' ') || 'Unknown'}
                              </span>
                            </div>
                            {product.brand?.name && (
                              <div className="text-sm text-gray-500">
                                Brand: {product.brand.name}
                              </div>
                            )}
                            {product.category?.name && (
                              <div className="text-sm text-gray-500">
                                Category: {product.category.name}
                              </div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Load More Button */}
                    {productPage < productTotalPages && (
                      <div className="mt-6 text-center">
                        <button
                          onClick={handleLoadMoreProducts}
                          disabled={loadingProducts}
                          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {loadingProducts ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                              Loading...
                            </>
                          ) : (
                            <>
                              Load More Products
                              <span className="ml-2 text-sm text-gray-500">
                                ({productPage} of {productTotalPages} pages)
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                    {productSearchTerm || productStatusFilter !== 'all' || productTypeFilter !== 'all' ? (
                      <>
                        <p className="text-sm text-gray-500 mb-4">
                          Try adjusting your search or filter criteria.
                        </p>
                        <button
                          onClick={() => {
                            setProductSearchTerm('');
                            setProductStatusFilter('all');
                            setProductTypeFilter('all');
                          }}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-700 bg-white hover:bg-gray-50"
                        >
                          Clear Filters
                        </button>
                      </>
                    ) : (
                      <p className="text-sm text-gray-500">
                        Create a product first to add variants.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Variants Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden sm:border-0">
        <div className="lg:hidden bg-gray-50 px-4 py-3 flex items-center justify-between border-b border-gray-200">
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={selectedVariants.length === variants.length && variants.length > 0}
              onChange={selectedVariants.length === variants.length ? deselectAllVariants : selectAllVariants}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
            />
            <span className="text-sm font-medium text-gray-700">Select All Variants</span>
          </div>
          <span className="text-xs text-gray-500">{variants.length} total</span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 block lg:table border-collapse">
            <thead className="bg-gray-50 hidden lg:table-header-group">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedVariants.length === variants.length && variants.length > 0}
                    onChange={selectedVariants.length === variants.length ? deselectAllVariants : selectAllVariants}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Variant
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Brand
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SKU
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
                  HSN Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Deal Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 block lg:table-row-group">
              {filteredVariants.map((variant) => (
                <React.Fragment key={variant._id}>
                  <tr className={`hover:bg-gray-50 flex flex-col lg:table-row ${expandedVariant === variant._id ? 'mb-0 lg:mb-0 pb-0 lg:pb-0 rounded-t-lg lg:rounded-none' : 'mb-4 lg:mb-0 pb-4 lg:pb-0 rounded-lg lg:rounded-none'} border-b lg:border-0 bg-white relative shadow-sm lg:shadow-none`}>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal lg:whitespace-nowrap flex lg:table-cell items-center justify-between lg:justify-start border-none border-b lg:border-b-0">
                      <span className="lg:hidden text-xs font-semibold text-gray-500 uppercase">Select</span>
                      <input
                        type="checkbox"
                        checked={selectedVariants.includes(variant._id)}
                        onChange={() => toggleVariantSelection(variant._id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal lg:whitespace-nowrap flex flex-row lg:table-cell items-center justify-between lg:justify-start border-none">
                      <div className="flex items-center w-full lg:w-auto justify-between lg:justify-start">
                        {variant.images?.[0]?.url && (
                          <img
                            src={variant.images[0].url}
                            alt={variant.variant_name}
                            className="h-10 w-10 min-w-[40px] rounded-lg object-cover mr-3 lg:block flex-shrink-0"
                          />
                        )}
                        <div className="text-right lg:text-left flex-1 pl-2">
                          <div className="text-sm font-medium text-gray-900 leading-snug break-words line-clamp-2 lg:line-clamp-none">
                            {variant.variant_name}
                          </div>
                          <div className="text-sm text-gray-500 line-clamp-1 lg:line-clamp-none">
                            {variant.attributes?.map(attr => `${attr.name}: ${attr.value}`).join(', ')}
                          </div>
                          {isDailyRecurringEvent(variant) && (
                            <div className="mt-1">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                Occurs Daily
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal lg:whitespace-nowrap flex lg:table-cell items-center justify-between lg:justify-start border-none text-sm text-gray-900 border-t lg:border-t-0">
                      <span className="lg:hidden text-xs font-semibold text-gray-500 uppercase">Brand</span>
                      <div className="flex items-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getVariantBrand(variant)
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-600'
                          }`}>
                          {getVariantBrand(variant) || 'No Brand'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal break-all lg:whitespace-nowrap lg:break-normal flex lg:table-cell items-center justify-between lg:justify-start border-none text-sm text-gray-900">
                      <span className="lg:hidden text-xs font-semibold text-gray-500 uppercase shrink-0 mr-4">SKU</span>
                      <span className="text-right">{variant.sku}</span>
                    </td>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal lg:whitespace-nowrap flex lg:table-cell items-center justify-between lg:justify-start border-none">
                      <span className="lg:hidden text-xs font-semibold text-gray-500 uppercase shrink-0 mr-4">Price</span>
                      <div className="text-right lg:text-left">
                        <div className="text-sm font-bold lg:font-normal text-gray-900">
                          {formatPrice(variant.price.base_price)}
                        </div>
                        {variant.price.sale_price && (
                          <div className="text-sm text-green-600 font-medium lg:font-normal">
                            Sale: {formatPrice(variant.price.sale_price)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal lg:whitespace-nowrap flex lg:table-cell items-center justify-between lg:justify-start border-none">
                      <span className="lg:hidden text-xs font-semibold text-gray-500 uppercase shrink-0 mr-4">Stock</span>
                      <div className="text-right lg:text-left">
                        <div className="flex items-center justify-end lg:justify-start space-x-2">
                          <div className="text-sm text-gray-900 font-medium whitespace-nowrap">
                            {variant.stock.quantity}
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => {
                                setStockUpdateData({
                                  variantId: variant._id,
                                  quantity: 1,
                                  type: 'add',
                                  reason: ''
                                });
                                setStockUpdateModal({ open: true, variant });
                              }}
                              className="p-1 text-green-600 hover:bg-green-100 rounded"
                              title="Add 1 to stock"
                            >
                              <PlusIcon className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => {
                                setStockUpdateData({
                                  variantId: variant._id,
                                  quantity: 1,
                                  type: 'remove',
                                  reason: ''
                                });
                                setStockUpdateModal({ open: true, variant });
                              }}
                              className="p-1 text-red-600 hover:bg-red-100 rounded"
                              title="Remove 1 from stock"
                            >
                              <MinusIcon className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                        {variant.is_low_stock && (
                          <div className="text-sm text-orange-600 flex items-center justify-end lg:justify-start mt-1">
                            <AlertTriangle className="h-3 w-3 mr-1 shrink-0" />
                            Low Stock
                          </div>
                        )}
                        <div className="text-xs text-gray-500 mt-1 lg:text-left">
                          Reserved: {variant.stock.reserved_quantity}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal lg:whitespace-nowrap flex lg:table-cell items-center justify-between lg:justify-start border-none">
                      <span className="lg:hidden text-xs font-semibold text-gray-500 uppercase shrink-0 mr-4">Status</span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(variant.status)} line-clamp-1`}>
                        {getStatusIcon(variant.status)}
                        <span className="ml-1 capitalize">{variant.status.replace('_', ' ')}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal lg:whitespace-nowrap flex lg:table-cell items-center justify-between lg:justify-start border-none text-sm text-gray-900">
                      <span className="lg:hidden text-xs font-semibold text-gray-500 uppercase hover:text-gray-900 shrink-0 mr-4">HSN</span>
                      <span className="text-right">{variant.hsn_code || '-'}</span>
                    </td>
                    <td className="px-4 py-3 lg:px-6 lg:py-4 whitespace-normal lg:whitespace-nowrap flex lg:table-cell items-center justify-between lg:justify-start border-none lg:whitespace-nowrap">
                      <span className="lg:hidden text-xs font-semibold text-gray-500 uppercase self-start mt-1 shrink-0 mr-4">Deal Info</span>
                      <div className="text-right lg:text-left flex-1 lg:flex-none flex justify-end lg:justify-start">
                        {variant.deal_info?.is_deal ? (
                          <div className="space-y-1.5 lg:min-w-[200px] text-right lg:text-left">
                            <div className="flex items-center justify-end lg:justify-start gap-1">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] lg:text-xs font-medium bg-orange-100 text-orange-800">
                                ✓ Deal Active
                              </span>
                            </div>
                            {variant.deal_info.deal_quantity !== undefined && (
                              <div className="text-xs text-gray-600">
                                Qty: {variant.deal_info.deal_quantity} | Sold: {variant.deal_info.deal_sold || 0}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">No Deal</span>
                        )}
                      </div>
                    </td>
                    <td className="hidden lg:table-cell px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(variant.createdAt)}
                    </td>
                    <td className={`px-4 py-3 lg:px-6 lg:py-4 whitespace-nowrap text-right text-sm font-medium border-t lg:border-none mt-2 lg:mt-0 flex justify-end bg-gray-50 lg:bg-transparent ${expandedVariant === variant._id ? 'lg:rounded-none' : 'rounded-b-lg lg:rounded-none'}`}>
                      <div className="flex items-center justify-end space-x-4 lg:space-x-2">
                        <button
                          onClick={() => setExpandedVariant(expandedVariant === variant._id ? null : variant._id)}
                          className="text-gray-400 hover:text-gray-600 p-2 lg:p-0"
                        >
                          {expandedVariant === variant._id ? (
                            <ChevronUp className="h-5 w-5 lg:h-4 lg:w-4" />
                          ) : (
                            <ChevronDown className="h-5 w-5 lg:h-4 lg:w-4" />
                          )}
                        </button>
                        <button
                          onClick={() => {
                            const productId = typeof variant.product_id === 'object'
                              ? variant.product_id._id
                              : variant.product_id;
                            router.push(`/seller/variants/${variant._id}/edit?productId=${productId}`);
                          }}
                          className="text-blue-600 hover:text-blue-900 p-2 lg:p-0"
                        >
                          <Edit className="h-5 w-5 lg:h-4 lg:w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteVariant(variant._id)}
                          disabled={deletingVariant === variant._id}
                          className="text-red-600 hover:text-red-900 disabled:opacity-50 p-2 lg:p-0"
                        >
                          {deletingVariant === variant._id ? (
                            <div className="animate-spin rounded-full h-5 w-5 lg:h-4 lg:w-4 border-b-2 border-red-600"></div>
                          ) : (
                            <Trash2 className="h-5 w-5 lg:h-4 lg:w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expandedVariant === variant._id && (
                    <tr className="block lg:table-row bg-white shadow-sm lg:shadow-none mb-4 lg:mb-0 rounded-b-lg lg:rounded-none">
                      <td colSpan={11} className="bg-gray-50 px-4 py-4 lg:px-6 block lg:table-cell rounded-b-lg lg:rounded-none">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                              <DollarSign className="h-4 w-4" />
                              Pricing Details
                            </h4>
                            <div className="space-y-1.5 text-sm bg-white p-3 rounded border">
                              <div className="flex justify-between">
                                <span className="text-gray-600">Base Price:</span>
                                <span className="font-medium">{formatPrice(variant.price.base_price)}</span>
                              </div>
                              {variant.price.sale_price && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Sale Price:</span>
                                  <span className="font-medium text-green-700">
                                    {formatPrice(variant.price.sale_price)}
                                    {variant.deal_info?.is_deal && (
                                      <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-800">
                                        Deal Price
                                      </span>
                                    )}
                                  </span>
                                </div>
                              )}
                              {variant.price.discount_percentage && (
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Discount:</span>
                                  <span className="font-medium text-orange-600">{variant.price.discount_percentage}%</span>
                                </div>
                              )}
                              {variant.price.sale_price && variant.price.base_price && (
                                <div className="flex justify-between pt-1 border-t">
                                  <span className="text-gray-600">Savings:</span>
                                  <span className="font-medium text-green-700">
                                    {formatPrice(variant.price.base_price - variant.price.sale_price)}
                                  </span>
                                </div>
                              )}
                              {variant.deal_info?.is_deal && variant.deal_info?.original_sale_price !== null && variant.deal_info?.original_sale_price !== undefined && (
                                <div className="text-blue-600 text-xs mt-2 pt-2 border-t border-blue-200 bg-blue-50 p-2 rounded">
                                  <div className="font-medium mb-1">After Deal Expires (will restore):</div>
                                  <div>Sale Price: {formatPrice(variant.deal_info.original_sale_price)}</div>
                                  {variant.deal_info.original_discount_percentage !== null && variant.deal_info.original_discount_percentage !== undefined && (
                                    <div>Discount: {variant.deal_info.original_discount_percentage}%</div>
                                  )}
                                </div>
                              )}
                              {variant.deal_info?.is_deal && (variant.deal_info?.original_sale_price === null || variant.deal_info?.original_sale_price === undefined) && (
                                <div className="text-gray-500 text-xs mt-2 pt-2 border-t italic">
                                  No original sale price to restore after deal
                                </div>
                              )}
                            </div>
                          </div>
                          {variant.deal_info?.is_deal && (
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                                <Tag className="h-4 w-4" />
                                Deal Information
                              </h4>
                              <div className="space-y-1.5 text-sm bg-white p-3 rounded border">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Status:</span>
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                    Active
                                  </span>
                                </div>
                                {variant.deal_info.deal_type && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Type:</span>
                                    <span className="font-medium capitalize">{variant.deal_info.deal_type.replace('_', ' ')}</span>
                                  </div>
                                )}
                                {variant.deal_info.deal_discount_percentage !== undefined && variant.deal_info.deal_discount_percentage > 0 && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Deal Discount:</span>
                                    <span className="font-medium text-green-700">{variant.deal_info.deal_discount_percentage}%</span>
                                  </div>
                                )}
                                {variant.deal_info.deal_quantity !== undefined && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Deal Quantity:</span>
                                    <span className="font-medium">{variant.deal_info.deal_quantity}</span>
                                  </div>
                                )}
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Sold:</span>
                                  <span className="font-medium">{variant.deal_info.deal_sold || 0}</span>
                                </div>
                                {variant.deal_info.deal_quantity !== undefined && variant.deal_info.deal_quantity > 0 && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Remaining:</span>
                                    <span className="font-medium text-green-700">
                                      {variant.deal_info.deal_quantity - (variant.deal_info.deal_sold || 0)}
                                      <span className="text-gray-500 ml-1 text-xs">
                                        ({Math.round(((variant.deal_info.deal_quantity - (variant.deal_info.deal_sold || 0)) / variant.deal_info.deal_quantity) * 100)}%)
                                      </span>
                                    </span>
                                  </div>
                                )}
                                {variant.deal_info.max_purchase_per_user && (
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Max per User:</span>
                                    <span className="font-medium">{variant.deal_info.max_purchase_per_user}</span>
                                  </div>
                                )}
                                {variant.deal_info.deal_start_date && (
                                  <div className="pt-2 border-t">
                                    <div className="text-gray-600 text-xs mb-1">Start Date:</div>
                                    <div className="font-medium">{formatDateTimeIST(variant.deal_info.deal_start_date)}</div>
                                    <div className="text-gray-500 text-[10px]">(IST)</div>
                                  </div>
                                )}
                                {variant.deal_info.deal_end_date && (
                                  <div className="pt-2 border-t">
                                    <div className="text-gray-600 text-xs mb-1">End Date:</div>
                                    <div className="font-medium">{formatDateTimeIST(variant.deal_info.deal_end_date)}</div>
                                    <div className="text-gray-500 text-[10px]">(IST)</div>
                                  </div>
                                )}
                                {variant.deal_info.deal_title && (
                                  <div className="pt-2 border-t">
                                    <div className="text-gray-600 text-xs mb-1">Title:</div>
                                    <div className="font-medium">{variant.deal_info.deal_title}</div>
                                  </div>
                                )}
                                {variant.deal_info.deal_description && (
                                  <div className="pt-2 border-t">
                                    <div className="text-gray-600 text-xs mb-1">Description:</div>
                                    <div className="text-xs">{variant.deal_info.deal_description}</div>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Stock Information</h4>
                            <div className="space-y-1 text-sm">
                              <div>Available: {variant.stock.quantity}</div>
                              <div>Reserved: {variant.stock.reserved_quantity}</div>
                              <div>Low Stock Threshold: {variant.stock.low_stock_threshold}</div>
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Brand & Attributes</h4>
                            <div className="space-y-1 text-sm">
                              <div className="font-medium">
                                Brand: <span className={getVariantBrand(variant) ? 'text-blue-800' : 'text-gray-600'}>
                                  {getVariantBrand(variant) || 'No Brand'}
                                </span>
                              </div>
                              {variant.attributes?.map((attr, idx) => (
                                <div key={idx}>{attr.name}: {attr.value}</div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing page <span className="font-medium">{currentPage}</span> of{' '}
                  <span className="font-medium">{totalPages}</span>
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = Math.max(1, Math.min(totalPages - 4, currentPage - 2)) + i;
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === page
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {filteredVariants.length === 0 && !loading && !showProductSelector && (
        <div className="text-center py-12">
          <Package className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No variants found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating a new product variant.
          </p>
          <div className="mt-6">
            <button
              onClick={handleProductSelectorOpen}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="-ml-1 mr-2 h-5 w-5" />
              Add Variant
            </button>
          </div>
        </div>
      )}

      {/* Stock Update Modal */}
      {stockUpdateModal.open && stockUpdateModal.variant && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Update Stock - {stockUpdateModal.variant.variant_name}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Current Stock: {stockUpdateModal.variant.stock.quantity}
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                  <select
                    value={stockUpdateData.type}
                    onChange={(e) => setStockUpdateData({ ...stockUpdateData, type: e.target.value as 'add' | 'remove' | 'reserve' | 'release' })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="add">Add Stock</option>
                    <option value="remove">Remove Stock</option>
                    <option value="reserve">Reserve Stock</option>
                    <option value="release">Release Reserved Stock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={stockUpdateData.quantity}
                    onChange={(e) => setStockUpdateData({ ...stockUpdateData, quantity: parseInt(e.target.value) || 0 })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason (Optional)</label>
                  <input
                    type="text"
                    value={stockUpdateData.reason}
                    onChange={(e) => setStockUpdateData({ ...stockUpdateData, reason: e.target.value })}
                    placeholder="e.g., Restock, Damaged, Return"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setStockUpdateModal({ open: false, variant: null })}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStockUpdate}
                  disabled={updatingStock || !stockUpdateData.quantity}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                >
                  {updatingStock ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Update Stock
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stock History Modal */}
      {stockHistoryModal.open && stockHistoryModal.variant && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-3/4 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Stock History - {stockHistoryModal.variant.variant_name}
                </h3>
                <button
                  onClick={() => setStockHistoryModal({ open: false, variant: null })}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="h-6 w-6" />
                </button>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Current Stock</p>
                    <p className="text-xl font-bold text-gray-900">{stockHistoryModal.variant.stock.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Reserved Stock</p>
                    <p className="text-xl font-bold text-orange-600">{stockHistoryModal.variant.stock.reserved_quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Available Stock</p>
                    <p className="text-xl font-bold text-green-600">
                      {stockHistoryModal.variant.stock.quantity - stockHistoryModal.variant.stock.reserved_quantity}
                    </p>
                  </div>
                </div>
              </div>
              <div className="max-h-96 overflow-y-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {stockHistoryModal.variant.stock_history?.map((entry, index) => (
                      <tr key={index}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(entry.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${entry.type === 'added' ? 'bg-green-100 text-green-800' :
                            entry.type === 'removed' ? 'bg-red-100 text-red-800' :
                              entry.type === 'reserved' ? 'bg-orange-100 text-orange-800' :
                                'bg-blue-100 text-blue-800'
                            }`}>
                            {entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {entry.quantity}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {entry.reason || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {(!stockHistoryModal.variant.stock_history || stockHistoryModal.variant.stock_history.length === 0) && (
                  <div className="text-center py-8 text-gray-500">
                    No stock history available
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Stock Update Modal */}
      {bulkStockUpdate.open && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Bulk Stock Update ({bulkStockUpdate.variants.length} variants)
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                  <select
                    value={bulkStockUpdate.type || 'add'}
                    onChange={(e) => {
                      const type = e.target.value as 'add' | 'remove';
                      setBulkStockUpdate({ ...bulkStockUpdate, type });
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="add">Add Stock</option>
                    <option value="remove">Remove Stock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity per variant</label>
                  <input
                    type="number"
                    min="1"
                    value={bulkStockUpdate.quantity || ''}
                    onChange={(e) => {
                      const quantity = parseInt(e.target.value) || 0;
                      setBulkStockUpdate({ ...bulkStockUpdate, quantity });
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-600">
                    This will update stock for {bulkStockUpdate.variants.length} selected variants.
                  </p>
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setBulkStockUpdate({ open: false, variants: [] })}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (bulkStockUpdate.type && bulkStockUpdate.quantity) {
                      handleBulkStockUpdate(bulkStockUpdate.type, bulkStockUpdate.quantity);
                    }
                  }}
                  disabled={updatingStock || !bulkStockUpdate.type || !bulkStockUpdate.quantity}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                >
                  {updatingStock ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Update All
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}