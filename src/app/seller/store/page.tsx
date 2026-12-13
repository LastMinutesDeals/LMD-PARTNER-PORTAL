'use client';

import { useState, useEffect } from 'react';
import {
  Store,
  Edit,
  Save,
  Camera,
  MapPin,
  Phone,
  Mail,
  Clock,
  Star,
  Users,
  Package,
  DollarSign
} from 'lucide-react';
import StoreImageManager from '@/components/StoreImageManager';
import { useVendorTerm } from '@/hooks/useVendorTerm';

interface StoreData {
  vendor_id: string;
  username: string;
  email: string;
  mobile: string;
  store_name: string;
  store_description: string;
  store_url?: string;
  city: string;
  address: string;
  pincode: string;
  business_hours: string;
  categories: string[];
  tax_name?: string;
  tax_number?: string;
  pan_number?: string;
  commission: number;
  rating?: number;
  total_reviews?: number;
  product_count?: number;
  order_count?: number;
  total_revenue?: number;
  status: string;
  onboarding_step: string;
  is_verified: boolean;
  images: {
    logo?: string;
    banner?: string;
    carousel: string[];
    gallery: string[];
  };
  documents?: Array<{
    type: string;
    documentId: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export default function SellerStore() {
  const [storeData, setStoreData] = useState<StoreData>({
    vendor_id: '',
    username: '',
    email: '',
    mobile: '',
    store_name: '',
    store_description: '',
    store_url: '',
    city: '',
    address: '',
    pincode: '',
    business_hours: '',
    categories: [],
    tax_name: '',
    tax_number: '',
    pan_number: '',
    commission: 0,
    rating: 0,
    total_reviews: 0,
    product_count: 0,
    order_count: 0,
    total_revenue: 0,
    status: 'active',
    onboarding_step: 'pending',
    is_verified: false,
    images: {
      logo: '',
      banner: '',
      carousel: [],
      gallery: []
    },
    documents: [],
    createdAt: '',
    updatedAt: ''
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<StoreData>>({});
  const [showImageManager, setShowImageManager] = useState(false);

  const { term } = useVendorTerm();

  useEffect(() => {
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/vendor/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          setStoreData(data.data);
          setEditData(data.data);
        }
      }
    } catch (error) {
      console.error('Error fetching store data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/vendor/profile`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editData),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setEditing(false);
          fetchStoreData();
        }
      }
    } catch (error) {
      console.error('Error updating store data:', error);
    }
  };

  const handleImageUpload = async (file: File, type: string) => {
    const sanitizeFileName = (fileName: string) => {
      const lastDotIndex = fileName.lastIndexOf('.');
      const nameWithoutExt = fileName.substring(0, lastDotIndex);
      const extension = fileName.substring(lastDotIndex);

      const sanitizedName = nameWithoutExt
        .replace(/[^a-zA-Z0-9]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '');

      return sanitizedName + extension;
    };

    const sanitizedFileName = sanitizeFileName(file.name);

    try {
      const token = localStorage.getItem('admin_token');

      const urlResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/vendor/images/${storeData.vendor_id}/upload-url`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName: sanitizedFileName,
          contentType: file.type,
          imageType: type
        }),
      });

      if (urlResponse.ok) {
        const { data } = await urlResponse.json();

        await fetch(data.uploadUrl, {
          method: 'PUT',
          body: file,
          headers: { 'Content-Type': file.type }
        });

        const cleanS3Url = data.uploadUrl.split('?')[0];

        const updateResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/vendor/images/${storeData.vendor_id}/images`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            images: {
              [type]: type === 'carousel' || type === 'gallery'
                ? [...(storeData.images[type as keyof typeof storeData.images] || []), cleanS3Url]
                : cleanS3Url
            }
          }),
        });

        if (updateResponse.ok) {
          fetchStoreData();
        }
      }
    } catch (error) {
      console.error('Error uploading image:', error);
    }
  };

  const handleImagesUpdated = () => {
    fetchStoreData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-0 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{term('ui.seller.store_management', 'Store Management')}</h1>
          <p className="text-gray-600">{term('ui.store_management_desc', 'Manage your store profile and settings')}</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {editing ? (
            <>
              <button
                onClick={() => setEditing(false)}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium flex items-center justify-center text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                {term('ui.cancel', 'Cancel')}
              </button>
              <button
                onClick={handleSave}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium flex items-center justify-center text-white bg-green-600 rounded-md hover:bg-green-700"
              >
                <Save className="h-4 w-4 mr-2" />
                {term('ui.save_changes', 'Save Changes')}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowImageManager(true)}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium flex items-center justify-center text-white bg-blue-600 rounded-md hover:bg-blue-700"
              >
                <Camera className="h-4 w-4 mr-2" />
                {term('ui.manage_images', 'Manage Images')}
              </button>
              <button
                onClick={() => setEditing(true)}
                className="w-full sm:w-auto px-4 py-2 text-sm font-medium flex items-center justify-center text-white bg-green-600 rounded-md hover:bg-green-700"
              >
                <Edit className="h-4 w-4 mr-2" />
                {term('ui.edit_store', 'Edit Store')}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Store Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex flex-col md:flex-row items-start md:items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Star className="h-6 w-6 text-blue-600" />
            </div>
            <div className="mt-2 md:mt-0 md:ml-4">
              <p className="text-sm font-medium text-gray-600">{term('ui.rating', 'Rating')}</p>
              <p className="text-2xl font-bold text-gray-900">{(storeData.rating || 0).toFixed(1)}</p>
              <p className="text-sm text-gray-500">{storeData.total_reviews || 0} {term('ui.reviews', 'reviews')}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex flex-col md:flex-row items-start md:items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Package className="h-6 w-6 text-green-600" />
            </div>
            <div className="mt-2 md:mt-0 md:ml-4">
              <p className="text-sm font-medium text-gray-600">{term('core.item_plural', 'Products')}</p>
              <p className="text-2xl font-bold text-gray-900">{storeData.product_count || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex flex-col md:flex-row items-start md:items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <div className="mt-2 md:mt-0 md:ml-4">
              <p className="text-sm font-medium text-gray-600">{term('core.order_plural', 'Orders')}</p>
              <p className="text-2xl font-bold text-gray-900">{storeData.order_count || 0}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex flex-col md:flex-row items-start md:items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="mt-2 md:mt-0 md:ml-4">
              <p className="text-sm font-medium text-gray-600">{term('ui.revenue', 'Revenue')}</p>
              <p className="text-2xl font-bold text-gray-900">₹{(storeData.total_revenue || 0).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">{term('ui.basic_information', 'Basic Information')}</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.store_name', 'Store Name')}</label>
              {editing ? (
                <input
                  type="text"
                  value={editData.store_name || ''}
                  onChange={(e) => setEditData({ ...editData, store_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                />
              ) : (
                <p className="text-gray-900">{storeData.store_name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.description', 'Description')}</label>
              {editing ? (
                <textarea
                  value={editData.store_description || ''}
                  onChange={(e) => setEditData({ ...editData, store_description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                />
              ) : (
                <p className="text-gray-900">{storeData.store_description}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.city', 'City')}</label>
              {editing ? (
                <input
                  type="text"
                  value={editData.city || ''}
                  onChange={(e) => setEditData({ ...editData, city: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                />
              ) : (
                <p className="text-gray-900">{storeData.city}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.address', 'Address')}</label>
              {editing ? (
                <input
                  type="text"
                  value={editData.address || ''}
                  onChange={(e) => setEditData({ ...editData, address: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                />
              ) : (
                <div className="flex items-center text-gray-900">
                  <MapPin className="h-4 w-4 mr-2" />
                  {storeData.address}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.pincode', 'Pincode')}</label>
                {editing ? (
                  <input
                    type="text"
                    value={editData.pincode || ''}
                    onChange={(e) => setEditData({ ...editData, pincode: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                ) : (
                  <p className="text-gray-900">{storeData.pincode}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.business_hours', 'Business Hours')}</label>
                {editing ? (
                  <input
                    type="text"
                    value={editData.business_hours || ''}
                    onChange={(e) => setEditData({ ...editData, business_hours: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                ) : (
                  <div className="flex items-center text-gray-900">
                    <Clock className="h-4 w-4 mr-2" />
                    {storeData.business_hours}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.mobile', 'Mobile')}</label>
                {editing ? (
                  <input
                    type="tel"
                    value={editData.mobile || ''}
                    onChange={(e) => setEditData({ ...editData, mobile: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                ) : (
                  <div className="flex items-center text-gray-900">
                    <Phone className="h-4 w-4 mr-2" />
                    {storeData.mobile}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.email', 'Email')}</label>
                {editing ? (
                  <input
                    type="email"
                    value={editData.email || ''}
                    onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                  />
                ) : (
                  <div className="flex items-center text-gray-900">
                    <Mail className="h-4 w-4 mr-2" />
                    {storeData.email}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">{term('ui.store_images', 'Store Images')}</h3>
            <button
              onClick={() => setShowImageManager(true)}
              className="px-3 py-1 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
            >
              <Camera className="h-4 w-4 mr-1 inline" />
              {term('ui.manage_images', 'Manage Images')}
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.store_logo', 'Store Logo')}</label>
              <div className="flex items-center space-x-4">
                {storeData.images.logo ? (
                  <img
                    src={storeData.images.logo}
                    alt="Store Logo"
                    className="w-16 h-16 rounded-lg object-cover border"
                  />
                ) : (
                  <div className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 text-xs">
                    No Logo
                  </div>
                )}
                <div className="text-sm text-gray-600">
                  {storeData.images.logo ? 'Logo uploaded' : 'No logo uploaded yet'}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{term('ui.store_banner', 'Store Banner')}</label>
              <div className="flex items-center space-x-4">
                {storeData.images.banner ? (
                  <img
                    src={storeData.images.banner}
                    alt="Store Banner"
                    className="w-32 h-16 rounded-lg object-cover border"
                  />
                ) : (
                  <div className="w-32 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500 text-xs">
                    No Banner
                  </div>
                )}
                <div className="text-sm text-gray-600">
                  {storeData.images.banner ? 'Banner uploaded' : 'No banner uploaded yet'}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Carousel Images ({storeData.images.carousel.length})
              </label>
              {storeData.images.carousel.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
                  {storeData.images.carousel.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Carousel ${index + 1}`}
                      className="w-full h-20 rounded-lg object-cover border"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-600 mb-2">No carousel images uploaded yet</div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {term('ui.gallery_images', 'Gallery Images')} ({storeData.images.gallery.length})
              </label>
              {storeData.images.gallery.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mb-2">
                  {storeData.images.gallery.map((image, index) => (
                    <img
                      key={index}
                      src={image}
                      alt={`Gallery ${index + 1}`}
                      className="w-full h-16 rounded-lg object-cover border"
                    />
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-600 mb-2">No gallery images uploaded yet</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{term('ui.store_status', 'Store Status')}</h3>
        <div className="flex items-center space-x-4 mb-4">
          <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${storeData.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
            {storeData.status}
          </span>
          {storeData.is_verified && (
            <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">
              Verified
            </span>
          )}
          <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-gray-100 text-gray-800">
            {storeData.onboarding_step}
          </span>
        </div>

        {storeData.categories && storeData.categories.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Categories</h4>
            <div className="flex flex-wrap gap-2">
              {storeData.categories.map((category, index) => (
                <span key={index} className="inline-flex px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                  {category}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {showImageManager && (
        <StoreImageManager
          vendorId={storeData.vendor_id}
          storeName={storeData.store_name}
          onClose={() => setShowImageManager(false)}
          onImagesUpdated={handleImagesUpdated}
        />
      )}
    </div>
  );
}