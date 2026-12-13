'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Plus,
  Image as ImageIcon,
  Package,
  Tag,
  DollarSign,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Calendar
} from 'lucide-react';
import RichTextContent from '@/components/RichTextContent';

interface Product {
  _id: string;
  name: string;
  description: string;
  brand: {
    _id: string;
    name: string;
    id?: string;
  } | string;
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
  status: string;
  images: Array<{
    url: string;
    is_primary: boolean;
    _id: string;
  }>;
  is_featured: boolean;
  is_best_seller: boolean;
  is_new_arrival: boolean;
  createdAt: string;
  variants?: ProductVariant[];
  product_type?: string; // Added product_type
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
  barcode?: string;
  is_low_stock?: boolean;
  available_quantity?: number;
  current_price?: number;
}

export default function ProductDetail() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.data?.product_type !== 'hotel_booking') throw new Error('Accommodation only');
        setProduct(data.data);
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

  const fetchProductVariants = async (productId: string) => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}/variants`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        return data.data || [];
      }
    } catch (error) {
      console.error('Error fetching variants:', error);
    }
    return [];
  };

  const toggleVariantExpansion = async (variantId: string) => {
    if (expandedVariants.includes(variantId)) {
      setExpandedVariants(expandedVariants.filter(id => id !== variantId));
    } else {
      setExpandedVariants([...expandedVariants, variantId]);
    }
  };

  const handleDeleteProduct = async () => {
    if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        router.push('/seller/products');
      } else {
        throw new Error('Failed to delete product');
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product. Please try again.');
    }
  };

  const handleDeleteVariant = async (variantId: string) => {
    if (!confirm('Are you sure you want to delete this variant?')) return;

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/products/${productId}/variants/${variantId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        // Refresh product data to get updated variants
        fetchProduct();
      } else {
        throw new Error('Failed to delete variant');
      }
    } catch (error) {
      console.error('Error deleting variant:', error);
      alert('Failed to delete variant. Please try again.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'out_of_stock': return 'bg-red-100 text-red-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4" />;
      case 'inactive': return <XCircle className="h-4 w-4" />;
      case 'out_of_stock': return <AlertTriangle className="h-4 w-4" />;
      case 'draft': return <Package className="h-4 w-4" />;
      default: return <Package className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Error loading product</h3>
        <p className="mt-1 text-sm text-gray-500">{error}</p>
        <div className="mt-6">
          <button
            onClick={fetchProduct}
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <Package className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">Product not found</h3>
        <p className="mt-1 text-sm text-gray-500">The product you're looking for doesn't exist.</p>
        <div className="mt-6">
          <Link
            href="/seller/products"
            className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="flex items-center gap-3 sm:space-x-4">
          <Link
            href="/seller/products"
            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 shrink-0"
          >
            <ArrowLeft className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Back to Products</span>
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">{product.name || 'Untitled Product'}</h1>
            <p className="text-sm sm:text-base text-gray-600">Product Details</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Link
            href={`/seller/products/${productId}/edit`}
            className="flex-1 sm:flex-none justify-center inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Product
          </Link>
          {product.product_type === 'hotel_booking' && (
            <Link
              href={`/seller/products/${productId}/availability`}
              className="flex-1 sm:flex-none justify-center inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <Calendar className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Availability</span>
              <span className="sm:hidden">Dates</span>
            </Link>
          )}
          <button
            onClick={handleDeleteProduct}
            className="flex-1 sm:flex-none justify-center inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Product
          </button>
        </div>
      </div>

      {/* Product Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Product Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Product Name</label>
                <p className="mt-1 text-sm text-gray-900">{product.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Brand</label>
                <p className="mt-1 text-sm text-gray-900">
                  {typeof product.brand === 'object' && product.brand !== null
                    ? product.brand.name
                    : product.brand || 'No brand specified'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <p className="mt-1 text-sm text-gray-900">{product.category?.name || 'No category'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Subcategory</label>
                <p className="mt-1 text-sm text-gray-900">{product.subcategory?.name || 'No subcategory'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <div className="mt-1 text-sm text-gray-900">
                  {product.description ? (
                    <RichTextContent content={product.description} />
                  ) : (
                    <span className="text-gray-500">No description available</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing Information */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Pricing Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(() => {
                const price = getProductPrice(product);
                return (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Base Price</label>
                      <p className="mt-1 text-lg font-semibold text-gray-900">₹{price.base_price}</p>
                    </div>
                    {price.sale_price && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Sale Price</label>
                        <p className="mt-1 text-lg font-semibold text-green-600">₹{price.sale_price}</p>
                      </div>
                    )}
                    {price.discount_percentage && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Discount</label>
                        <p className="mt-1 text-lg font-semibold text-red-600">{price.discount_percentage}%</p>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          {/* Stock Information */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Stock Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Total Stock</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">{getProductTotalStock(product)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Variants Count</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">{product.variants?.length || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status and Actions */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Status & Actions</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <div className="mt-1 flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(product.status || 'active')}`}>
                    {getStatusIcon(product.status || 'active')}
                    <span className="ml-1 capitalize">{(product.status || 'active').replace('_', ' ')}</span>
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Featured</span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${product.is_featured ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {product.is_featured ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Best Seller</span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${product.is_best_seller ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {product.is_best_seller ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">New Arrival</span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${product.is_new_arrival ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {product.is_new_arrival ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Images */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Images</h2>
            <div className="space-y-3">
              {product.images && product.images.length > 0 ? (
                product.images.map((image, index) => (
                  <div key={image._id} className="relative">
                    <img
                      src={image.url}
                      alt={`${product.name} - Image ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    {image.is_primary && (
                      <span className="absolute top-2 right-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                        Primary
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <ImageIcon className="mx-auto h-8 w-8 mb-2" />
                  <p>No images uploaded</p>
                </div>
              )}
            </div>
          </div>

          {/* Product Details */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Details</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Created</label>
                <p className="mt-1 text-sm text-gray-900">{product.createdAt ? formatDate(product.createdAt) : 'Date not available'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Product ID</label>
                <p className="mt-1 text-sm text-gray-900 font-mono">{product._id || 'ID not available'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Variants */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Product Variants</h2>
          <Link
            href={`/seller/products/${productId}/variants/add`}
            className="inline-flex max-w-max items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Variant
          </Link>
        </div>

        {product.variants && product.variants.length > 0 ? (
          <div className="space-y-4">
            {product.variants.map((variant) => (
              <div key={variant._id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center flex-wrap gap-2">
                      <h3 className="text-lg font-medium text-gray-900">{variant.variant_name || 'Untitled Variant'}</h3>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(variant.status || 'active')}`}>
                        {getStatusIcon(variant.status || 'active')}
                        <span className="ml-1 capitalize">{(variant.status || 'active').replace('_', ' ')}</span>
                      </span>
                    </div>

                    <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">SKU:</span>
                        <span className="ml-1 font-mono break-all">{variant.sku || 'No SKU'}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Price:</span>
                        <span className="ml-1 font-semibold">₹{variant.price?.base_price || 0}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Stock:</span>
                        <span className="ml-1">{variant.stock?.quantity || 0}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Available:</span>
                        <span className="ml-1">{variant.available_quantity || 0}</span>
                      </div>
                    </div>

                    {/* Variant Attributes */}
                    {variant.attributes && variant.attributes.length > 0 && (
                      <div className="mt-3">
                        <span className="text-sm text-gray-600">Attributes:</span>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {variant.attributes.map((attr, index) => (
                            <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">
                              {attr.name}: {attr.value}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col lg:flex-row space-x-2 sm:space-x-0 sm:space-y-2 lg:space-y-0 lg:space-x-2 w-full sm:w-auto mt-4 sm:mt-0">
                    <Link
                      href={`/seller/variants/${variant._id}/edit?productId=${productId}`}
                      className="flex-1 sm:flex-none justify-center inline-flex items-center px-3 py-2 sm:py-1 border border-gray-300 rounded-md text-sm sm:text-xs font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <Edit className="h-4 w-4 sm:h-3 sm:w-3 mr-1" />
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDeleteVariant(variant._id)}
                      className="flex-1 sm:flex-none justify-center inline-flex items-center px-3 py-2 sm:py-1 border border-transparent rounded-md text-sm sm:text-xs font-medium text-white bg-red-600 hover:bg-red-700"
                    >
                      <Trash2 className="h-4 w-4 sm:h-3 sm:w-3 mr-1" />
                      Delete
                    </button>
                  </div>
                </div>

                {/* Variant Images */}
                {variant.images && variant.images.length > 0 && (
                  <div className="mt-4">
                    <span className="text-sm text-gray-600">Variant Images:</span>
                    <div className="mt-2 flex space-x-2">
                      {variant.images.map((image, index) => (
                        <div key={image._id} className="relative">
                          <img
                            src={image.url}
                            alt={`${variant.variant_name} - Image ${index + 1}`}
                            className="w-16 h-16 object-cover rounded"
                          />
                          {image.is_primary && (
                            <span className="absolute top-0 right-0 bg-blue-500 text-white text-xs px-1 rounded">
                              P
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Package className="mx-auto h-8 w-8 mb-2" />
            <p>No variants created yet</p>
            <Link
              href={`/seller/products/${productId}/variants/add`}
              className="mt-2 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create First Variant
            </Link>
          </div>
        )}
      </div>
    </div>
  );
} 