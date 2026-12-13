'use client';

import { useState, useEffect } from 'react';
import { X, Upload, Calendar, Plus, Trash2, MoveUp, MoveDown } from 'lucide-react';
import { apiRequest, API_CONFIG, buildS3Url } from '../../config/api';
import { useAuth } from '../../contexts/AuthContext';

interface CarouselItem {
  _id?: string;
  title: string;
  description?: string;
  imageUrl: string;
  actionType: 'link' | 'product' | 'category' | 'vendor' | 'search' | 'none';
  actionUrl?: string;
  actionData?: any;
  displayOrder: number;
  backgroundColor: string;
  textColor: string;
  tags: string[];
  keywords: string[];
}

interface Carousel {
  _id: string;
  title: string;
  description?: string;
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
  priority: number;
  displayOrder: number;
  autoPlay: boolean;
  autoPlaySpeed: number;
  showNavigation: boolean;
  showIndicators: boolean;
  infiniteLoop: boolean;
  tags: string[];
  keywords: string[];
  items: CarouselItem[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy?: string;
}

interface CarouselModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  carousel?: Carousel | null;
}

export default function CarouselModal({ isOpen, onClose, onSuccess, carousel }: CarouselModalProps) {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isActive: true,
    startDate: '',
    endDate: '',
    platform: 'both' as 'web' | 'mobile' | 'both',
    pageType: 'home',
    pageId: '',
    contentType: 'carousel',
    season: '',
    vendorId: '',
    categoryId: '',
    subcategoryId: '',
    productId: '',
    priority: 1,
    displayOrder: 0,
    autoPlay: true,
    autoPlaySpeed: 5000,
    showNavigation: true,
    showIndicators: true,
    infiniteLoop: true,
    tags: [] as string[],
    keywords: [] as string[],
  });
  const [items, setItems] = useState<CarouselItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentUploadingItem, setCurrentUploadingItem] = useState<number | null>(null);

  useEffect(() => {
    if (carousel) {
      setFormData({
        title: carousel.title,
        description: carousel.description || '',
        isActive: carousel.isActive,
        startDate: carousel.startDate ? new Date(carousel.startDate).toISOString().split('T')[0] : '',
        endDate: carousel.endDate ? new Date(carousel.endDate).toISOString().split('T')[0] : '',
        platform: carousel.platform,
        pageType: carousel.pageType,
        pageId: carousel.pageId || '',
        contentType: carousel.contentType,
        season: carousel.season || '',
        vendorId: carousel.vendorId || '',
        categoryId: carousel.categoryId || '',
        subcategoryId: carousel.subcategoryId || '',
        productId: carousel.productId || '',
        priority: carousel.priority,
        displayOrder: carousel.displayOrder,
        autoPlay: carousel.autoPlay,
        autoPlaySpeed: carousel.autoPlaySpeed,
        showNavigation: carousel.showNavigation,
        showIndicators: carousel.showIndicators,
        infiniteLoop: carousel.infiniteLoop,
        tags: carousel.tags || [],
        keywords: carousel.keywords || [],
      });
      setItems(carousel.items || []);
    } else {
      setFormData({
        title: '',
        description: '',
        isActive: true,
        startDate: '',
        endDate: '',
        platform: 'both',
        pageType: 'home',
        pageId: '',
        contentType: 'carousel',
        season: '',
        vendorId: '',
        categoryId: '',
        subcategoryId: '',
        productId: '',
        priority: 1,
        displayOrder: 0,
        autoPlay: true,
        autoPlaySpeed: 5000,
        showNavigation: true,
        showIndicators: true,
        infiniteLoop: true,
        tags: [],
        keywords: [],
      });
      setItems([]);
    }
  }, [carousel]);

  const addItem = () => {
    const newItem: CarouselItem = {
      title: '',
      description: '',
      imageUrl: '',
      actionType: 'none',
      actionUrl: '',
      actionData: {},
      displayOrder: items.length + 1,
      backgroundColor: '#ffffff',
      textColor: '#000000',
      tags: [],
      keywords: [],
    };
    setItems([...items, newItem]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof CarouselItem, value: any) => {
    const updatedItems = [...items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    setItems(updatedItems);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === items.length - 1) return;

    const updatedItems = [...items];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    // Swap items
    [updatedItems[index], updatedItems[newIndex]] = [updatedItems[newIndex], updatedItems[index]];
    
    // Update display order
    updatedItems.forEach((item, i) => {
      item.displayOrder = i + 1;
    });
    
    setItems(updatedItems);
  };

  const handleItemFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, itemIndex: number) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      setCurrentUploadingItem(itemIndex);
      
      const uploadUrlResponse = await apiRequest(API_CONFIG.ENDPOINTS.RETAIL.ADVERTISING.UPLOAD_URL, {
        method: 'POST',
        body: JSON.stringify({
          fileName: `carousel-item-${Date.now()}-${itemIndex}.jpg`,
          contentType: 'image/jpeg',
          imageType: 'carousel',
        }),
      });

      const uploadUrl = (uploadUrlResponse.data as any).uploadUrl;
      const uploadKey = (uploadUrlResponse.data as any).key;

      if (!uploadUrl || !uploadKey) {
        throw new Error('Failed to generate upload URL or key');
      }

      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (uploadResponse.ok) {
        const imageUrl = buildS3Url(uploadKey);
        updateItem(itemIndex, 'imageUrl', imageUrl);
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
      setCurrentUploadingItem(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title) {
      alert('Title is required');
      return;
    }

    if (items.length === 0) {
      alert('At least one carousel item is required');
      return;
    }

    // Validate items
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (!item.title || !item.imageUrl) {
        alert(`Item ${i + 1} must have title and image`);
        return;
      }
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        items: items.map((item, index) => ({
          ...item,
          displayOrder: index + 1
        })),
        createdBy: user?._id,
      };

      console.log('Submitting carousel data:', payload);

      if (carousel) {
        // Update existing carousel
        await apiRequest(API_CONFIG.ENDPOINTS.RETAIL.ADVERTISING.CAROUSEL_BY_ID(carousel._id), {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        // Create new carousel
        await apiRequest(API_CONFIG.ENDPOINTS.RETAIL.ADVERTISING.CAROUSELS, {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      onSuccess();
    } catch (error) {
      console.error('Error saving carousel:', error);
      alert(`Error saving carousel: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 text-black">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            {carousel ? 'Edit Carousel' : 'Create New Carousel'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Platform and Page Settings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Platform
              </label>
              <select
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="both">Both</option>
                <option value="web">Web</option>
                <option value="mobile">Mobile</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Page Type
              </label>
              <select
                value={formData.pageType}
                onChange={(e) => setFormData({ ...formData, pageType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="home">Home</option>
                <option value="category">Category</option>
                <option value="product">Product</option>
                <option value="vendor">Vendor</option>
                <option value="hotels">Hotels</option>
                <option value="movies">Movies</option>
                <option value="search">Search</option>
                <option value="cart">Cart</option>
                <option value="checkout">Checkout</option>
                <option value="profile">Profile</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Content Type
              </label>
              <select
                value={formData.contentType}
                onChange={(e) => setFormData({ ...formData, contentType: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="carousel">Carousel</option>
                <option value="featured">Featured</option>
                <option value="trending">Trending</option>
                <option value="seasonal_sale">Seasonal Sale</option>
                <option value="vendor_promotion">Vendor Promotion</option>
                <option value="product_promotion">Product Promotion</option>
                <option value="flash_deal">Flash Deal</option>
                <option value="new_arrival">New Arrival</option>
              </select>
            </div>
          </div>

          {/* Carousel Settings */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-medium mb-4">Carousel Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="autoPlay"
                  checked={formData.autoPlay}
                  onChange={(e) => setFormData({ ...formData, autoPlay: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor="autoPlay" className="text-sm">Auto Play</label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Auto Play Speed (ms)
                </label>
                <input
                  type="number"
                  value={formData.autoPlaySpeed}
                  onChange={(e) => setFormData({ ...formData, autoPlaySpeed: parseInt(e.target.value) })}
                  min="1000"
                  max="30000"
                  step="1000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="showNavigation"
                  checked={formData.showNavigation}
                  onChange={(e) => setFormData({ ...formData, showNavigation: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor="showNavigation" className="text-sm">Show Navigation</label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="showIndicators"
                  checked={formData.showIndicators}
                  onChange={(e) => setFormData({ ...formData, showIndicators: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor="showIndicators" className="text-sm">Show Indicators</label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="infiniteLoop"
                  checked={formData.infiniteLoop}
                  onChange={(e) => setFormData({ ...formData, infiniteLoop: e.target.checked })}
                  className="mr-2"
                />
                <label htmlFor="infiniteLoop" className="text-sm">Infinite Loop</label>
              </div>
            </div>
          </div>

          {/* Carousel Items */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Carousel Items ({items.length})</h3>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </button>
            </div>

            {items.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <p className="text-gray-500">No items added yet. Click "Add Item" to get started.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">Item {index + 1}</h4>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => moveItem(index, 'up')}
                          disabled={index === 0}
                          className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                        >
                          <MoveUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(index, 'down')}
                          disabled={index === items.length - 1}
                          className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                        >
                          <MoveDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="p-1 text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Title *
                        </label>
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) => updateItem(index, 'title', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description
                        </label>
                        <input
                          type="text"
                          value={item.description || ''}
                          onChange={(e) => updateItem(index, 'description', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Image *
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleItemFileUpload(e, index)}
                            className="flex-1"
                            disabled={uploading && currentUploadingItem === index}
                          />
                          {uploading && currentUploadingItem === index && (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                          )}
                        </div>
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="mt-2 w-32 h-20 object-cover rounded"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Action Type
                        </label>
                        <select
                          value={item.actionType}
                          onChange={(e) => updateItem(index, 'actionType', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="none">None</option>
                          <option value="link">Link</option>
                          <option value="product">Product</option>
                          <option value="category">Category</option>
                          <option value="vendor">Vendor</option>
                          <option value="search">Search</option>
                        </select>
                      </div>

                      {item.actionType !== 'none' && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Action URL
                          </label>
                          <input
                            type="text"
                            value={item.actionUrl || ''}
                            onChange={(e) => updateItem(index, 'actionUrl', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : (carousel ? 'Update Carousel' : 'Create Carousel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 