'use client';

import { useState, useEffect } from 'react';
import { X, Upload, Calendar } from 'lucide-react';
import { apiRequest, API_CONFIG, buildS3Url } from '../../config/api';
import { useAuth } from '../../contexts/AuthContext';

interface Banner {
  _id: string;
  title: string;
  description?: string;
  imageUrl: string;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  platform: 'web' | 'mobile' | 'both';
  pageType: string;
  pageId?: string;
  contentType: string;
  season?: string;
  vendorId?: string;
  categoryId?: string;
  subcategoryId?: string;
  productId?: string;
  actionType: 'link' | 'product' | 'category' | 'vendor' | 'search' | 'none';
  actionUrl?: string;
  actionData?: any;
  priority: number;
  displayOrder: number;
  backgroundColor: string;
  textColor: string;
  tags: string[];
  keywords: string[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
}

interface BannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  banner?: Banner | null;
}

export default function BannerModal({ isOpen, onClose, onSuccess, banner }: BannerModalProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    isActive: true,
    startDate: '',
    endDate: '',
    platform: 'both' as 'web' | 'mobile' | 'both',
    pageType: 'home',
    pageId: '',
    contentType: 'banner',
    season: '',
    vendorId: '',
    categoryId: '',
    subcategoryId: '',
    productId: '',
    actionType: 'none' as 'link' | 'product' | 'category' | 'vendor' | 'search' | 'none',
    actionUrl: '',
    actionData: {},
    priority: 1,
    displayOrder: 0,
    backgroundColor: '#ffffff',
    textColor: '#000000',
    tags: [] as string[],
    keywords: [] as string[],
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (banner) {
      setFormData({
        title: banner.title,
        description: banner.description || '',
        imageUrl: banner.imageUrl,
        isActive: banner.isActive,
        startDate: banner.startDate ? new Date(banner.startDate).toISOString().split('T')[0] : '',
        endDate: banner.endDate ? new Date(banner.endDate).toISOString().split('T')[0] : '',
        platform: banner.platform,
        pageType: banner.pageType,
        pageId: banner.pageId || '',
        contentType: banner.contentType,
        season: banner.season || '',
        vendorId: banner.vendorId || '',
        categoryId: banner.categoryId || '',
        subcategoryId: banner.subcategoryId || '',
        productId: banner.productId || '',
        actionType: banner.actionType,
        actionUrl: banner.actionUrl || '',
        actionData: banner.actionData || {},
        priority: banner.priority,
        displayOrder: banner.displayOrder,
        backgroundColor: banner.backgroundColor,
        textColor: banner.textColor,
        tags: banner.tags || [],
        keywords: banner.keywords || [],
      });
    } else {
      setFormData({
        title: '',
        description: '',
        imageUrl: '',
        isActive: true,
        startDate: '',
        endDate: '',
        platform: 'both',
        pageType: 'home',
        pageId: '',
        contentType: 'BANNER',
        season: '',
        vendorId: '',
        categoryId: '',
        subcategoryId: '',
        productId: '',
        actionType: 'none',
        actionUrl: '',
        actionData: {},
        priority: 1,
        displayOrder: 0,
        backgroundColor: '#ffffff',
        textColor: '#000000',
        tags: [],
        keywords: [],
      });
    }
  }, [banner]);



  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      
      // Generate upload URL and get the response directly
      const uploadUrlResponse = await apiRequest(API_CONFIG.ENDPOINTS.RETAIL.ADVERTISING.UPLOAD_URL, {
        method: 'POST',
        body: JSON.stringify({
          fileName: `banner-${Date.now()}.jpg`,
          contentType: 'image/jpeg',
          imageType: 'banner',
        }),
      });

      const uploadUrl = (uploadUrlResponse.data as any).uploadUrl;
      const uploadKey = (uploadUrlResponse.data as any).key;

      console.log('Generated upload URL:', uploadUrl);
      console.log('Generated upload key:', uploadKey);

      if (!uploadUrl || !uploadKey) {
        throw new Error('Failed to generate upload URL or key');
      }

      console.log('Uploading file to:', uploadUrl);
      console.log('File details:', { name: file.name, type: file.type, size: file.size });

      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      console.log('Upload response status:', uploadResponse.status);
      console.log('Upload response headers:', Object.fromEntries(uploadResponse.headers.entries()));

      if (uploadResponse.ok) {
        // Construct the proper S3 URL using the helper function
        const imageUrl = buildS3Url(uploadKey);
        console.log('Generated image URL:', imageUrl);
        setFormData(prev => ({ ...prev, imageUrl }));
      } else {
        const errorText = await uploadResponse.text();
        console.error('Upload failed:', uploadResponse.status, errorText);
        alert(`Upload failed: ${uploadResponse.status} - ${errorText}`);
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert(`Upload error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.title || !formData.imageUrl) {
      alert('Please fill in all required fields');
      return;
    }

    if (!user && !banner) {
      alert('User authentication required');
      return;
    }

    try {
      setLoading(true);
      const endpoint = banner 
        ? API_CONFIG.ENDPOINTS.RETAIL.ADVERTISING.BANNER_BY_ID(banner._id)
        : API_CONFIG.ENDPOINTS.RETAIL.ADVERTISING.BANNERS;
      const method = banner ? 'PUT' : 'POST';

      // Prepare the data to send, ensuring all required fields are included
      const bannerData = {
        ...formData,
        // Ensure required fields are present - use correct enum values
        contentType: formData.contentType || 'BANNER',
        pageType: formData.pageType || 'home',
        // Add createdBy field for new banners (backend should handle this for updates)
        ...(banner ? {} : { createdBy: user?._id || 'admin' }),
      };

      console.log('User object:', user);
      console.log('Form data:', formData);
      console.log('Final banner data being sent:', bannerData);
      console.log('JSON stringified data:', JSON.stringify(bannerData, null, 2));

      const requestBody = JSON.stringify(bannerData);
      console.log('Request endpoint:', endpoint);
      console.log('Request method:', method);
      console.log('Request body:', requestBody);
      
      await apiRequest(endpoint, {
        method,
        body: requestBody,
      });

      onSuccess();
    } catch (error) {
      console.error('Error saving banner:', error);
      alert('Failed to save banner');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed text-black inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose}></div>

      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                {banner ? 'Edit Banner' : 'Create New Banner'}
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="Enter banner description..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Image *
                </label>
                {formData.imageUrl ? (
                  <div className="mt-1">
                    <img
                      src={formData.imageUrl}
                      alt="Banner preview"
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                      className="mt-2 text-sm text-red-600 hover:text-red-800"
                    >
                      Remove image
                    </button>
                  </div>
                ) : (
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                          <span>Upload a file</span>
                          <input
                            type="file"
                            className="sr-only"
                            accept="image/*"
                            onChange={handleFileUpload}
                            disabled={uploading}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                    </div>
                  </div>
                )}
                {uploading && (
                  <div className="mt-2 text-sm text-gray-500">
                    Uploading...
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Status
                </label>
                <div className="mt-1">
                  <label className="inline-flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <span className="ml-2 text-sm text-gray-700">Active</span>
                  </label>
                </div>
              </div>

              {/* Platform and Page Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Platform *
                  </label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData(prev => ({ ...prev, platform: e.target.value as 'web' | 'mobile' | 'both' }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    required
                  >
                    <option value="both">Both (Web & Mobile)</option>
                    <option value="web">Web Only</option>
                    <option value="mobile">Mobile Only</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Page Type *
                  </label>
                  <select
                    value={formData.pageType}
                    onChange={(e) => setFormData(prev => ({ ...prev, pageType: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    required
                  >
                    <option value="home">Home</option>
                    <option value="category">Category</option>
                    <option value="product">Product</option>
                    <option value="vendor">Vendor</option>
                    <option value="hotels">Hotels</option>
                    <option value="movies">Movies</option>
                    <option value="search">Search</option>
                    <option value="checkout">Checkout</option>
                    <option value="profile">Profile</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Content Type *
                  </label>
                  <select
                    value={formData.contentType}
                    onChange={(e) => setFormData(prev => ({ ...prev, contentType: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    required
                  >
                    <option value="BANNER">Banner</option>
                    <option value="SEASONAL_SALE">Seasonal Sale</option>
                    <option value="BRANDING">Branding</option>
                    <option value="VENDOR_PROMOTION">Vendor Promotion</option>
                    <option value="PRODUCT_PROMOTION">Product Promotion</option>
                    <option value="CATEGORY_PROMOTION">Category Promotion</option>
                    <option value="FLASH_DEAL">Flash Deal</option>
                    <option value="NEW_ARRIVAL">New Arrival</option>
                    <option value="TRENDING">Trending</option>
                    <option value="FEATURED">Featured</option>
                    <option value="ADVERTISEMENT">Advertisement</option>
                    <option value="ANNOUNCEMENT">Announcement</option>
                    <option value="EVENT">Event</option>
                    <option value="CUSTOM">Custom</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Season
                  </label>
                  <select
                    value={formData.season}
                    onChange={(e) => setFormData(prev => ({ ...prev, season: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  >
                    <option value="">No Season</option>
                    <option value="spring">Spring</option>
                    <option value="summer">Summer</option>
                    <option value="autumn">Autumn</option>
                    <option value="winter">Winter</option>
                    <option value="holiday">Holiday</option>
                    <option value="back_to_school">Back to School</option>
                    <option value="black_friday">Black Friday</option>
                    <option value="christmas">Christmas</option>
                    <option value="new_year">New Year</option>
                  </select>
                </div>
              </div>

              {/* Priority and Display Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Priority
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.priority}
                    onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) || 1 }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData(prev => ({ ...prev, displayOrder: parseInt(e.target.value) || 0 }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </div>

              {/* Action Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Action Type
                  </label>
                  <select
                    value={formData.actionType}
                    onChange={(e) => setFormData(prev => ({ ...prev, actionType: e.target.value as any }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  >
                    <option value="none">No Action</option>
                    <option value="link">External Link</option>
                    <option value="product">Product</option>
                    <option value="category">Category</option>
                    <option value="vendor">Vendor</option>
                    <option value="search">Search</option>
                  </select>
                </div>
                {formData.actionType === 'link' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Action URL
                    </label>
                    <input
                      type="url"
                      value={formData.actionUrl}
                      onChange={(e) => setFormData(prev => ({ ...prev, actionUrl: e.target.value }))}
                      className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      placeholder="https://example.com"
                    />
                  </div>
                )}
              </div>

              {/* Color Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Background Color
                  </label>
                  <input
                    type="color"
                    value={formData.backgroundColor}
                    onChange={(e) => setFormData(prev => ({ ...prev, backgroundColor: e.target.value }))}
                    className="mt-1 block w-full h-10 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Text Color
                  </label>
                  <input
                    type="color"
                    value={formData.textColor}
                    onChange={(e) => setFormData(prev => ({ ...prev, textColor: e.target.value }))}
                    className="mt-1 block w-full h-10 border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Tags and Keywords */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.tags.join(', ')}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
                  }))}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="sale, discount, featured"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Keywords (comma separated)
                </label>
                <input
                  type="text"
                  value={formData.keywords.join(', ')}
                  onChange={(e) => setFormData(prev => ({ 
                    ...prev, 
                    keywords: e.target.value.split(',').map(keyword => keyword.trim()).filter(keyword => keyword.length > 0)
                  }))}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="electronics, gadgets, tech"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  />
                </div>
              </div>
            </form>
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
            >
              {loading ? 'Saving...' : (banner ? 'Update Banner' : 'Create Banner')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>

  );
} 