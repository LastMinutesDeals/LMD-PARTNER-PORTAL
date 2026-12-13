'use client';

import { useState, useEffect } from 'react';
import { Upload, Trash2, Move, Image as ImageIcon, X, Plus } from 'lucide-react';
import { API_CONFIG, apiRequest } from '../config/api';

interface StoreImages {
  logo?: string;
  banner?: string;
  carousel: string[];
  gallery: string[];
}

interface StoreImageManagerProps {
  vendorId: string;
  storeName: string;
  onClose: () => void;
  onImagesUpdated?: () => void;
}

export default function StoreImageManager({ 
  vendorId, 
  storeName, 
  onClose, 
  onImagesUpdated 
}: StoreImageManagerProps) {
  const [images, setImages] = useState<StoreImages>({
    carousel: [],
    gallery: []
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [selectedImageType, setSelectedImageType] = useState<'logo' | 'banner' | 'carousel' | 'gallery'>('logo');
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    fetchStoreImages();
  }, [vendorId]);

  const fetchStoreImages = async () => {
    try {
      setLoading(true);
      const response = await apiRequest<{ images: StoreImages }>(
        API_CONFIG.ENDPOINTS.RETAIL.VENDOR_IMAGES(vendorId)
      );
      
      if (response.success && response.data) {
        console.log('Fetched store images:', response.data.images);
        setImages(response.data.images);
      }
    } catch (error) {
      console.error('Error fetching store images:', error);
      setError('Failed to load store images');
    } finally {
      setLoading(false);
    }
  };

  const generateUploadUrl = async (file: File, imageType: string) => {
    // Sanitize filename by removing spaces and special characters
    const sanitizeFileName = (fileName: string) => {
      // Remove file extension first
      const lastDotIndex = fileName.lastIndexOf('.');
      const nameWithoutExt = fileName.substring(0, lastDotIndex);
      const extension = fileName.substring(lastDotIndex);
      
      // Replace spaces and special characters with underscores
      const sanitizedName = nameWithoutExt
        .replace(/[^a-zA-Z0-9]/g, '_') // Replace non-alphanumeric characters with underscores
        .replace(/_+/g, '_') // Replace multiple consecutive underscores with single underscore
        .replace(/^_|_$/g, ''); // Remove leading and trailing underscores
      
      return sanitizedName + extension;
    };

    const sanitizedFileName = sanitizeFileName(file.name);

    try {
      const response = await apiRequest<{
        uploadUrl: string;
        key: string;
        maxSize: number;
      }>(API_CONFIG.ENDPOINTS.RETAIL.VENDOR_IMAGE_UPLOAD_URL(vendorId), {
        method: 'POST',
        body: JSON.stringify({
          fileName: sanitizedFileName,
          contentType: file.type,
          imageType
        })
      });

      return response.data;
    } catch (error) {
      throw new Error('Failed to generate upload URL');
    }
  };

  const uploadToS3 = async (file: File, uploadUrl: string) => {
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to upload to S3');
    }
  };

  const updateStoreImages = async (imageType: string, imageUrl: string) => {
    try {
      // Clean the S3 URL by removing query parameters
      const cleanImageUrl = imageUrl.split('?')[0];
      
      // Prepare the images object based on the image type
      const imagesUpdate: Partial<StoreImages> = {};
      
      if (imageType === 'logo' || imageType === 'banner') {
        // Single image types
        imagesUpdate[imageType] = cleanImageUrl;
      } else if (imageType === 'carousel' || imageType === 'gallery') {
        // Array image types - add to existing array
        const currentArray = images[imageType] || [];
        imagesUpdate[imageType] = [...currentArray, cleanImageUrl];
      }

      await apiRequest(API_CONFIG.ENDPOINTS.RETAIL.VENDOR_IMAGE_UPDATE(vendorId), {
        method: 'PATCH',
        body: JSON.stringify({
          images: imagesUpdate
        })
      });
    } catch (error) {
      throw new Error('Failed to update store images');
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate file type
    if (!API_CONFIG.UPLOAD.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Invalid file type. Please upload JPEG, PNG, or WebP images.');
      return;
    }

    // Validate file size
    if (file.size > API_CONFIG.UPLOAD.MAX_FILE_SIZE) {
      setError('File size too large. Maximum size is 5MB.');
      return;
    }

    try {
      setUploading(true);
      setError('');

      // Generate upload URL
      const uploadData = await generateUploadUrl(file, selectedImageType);

      if (!uploadData) {
        throw new Error('Failed to generate upload URL');
      }

      // Upload to S3
      await uploadToS3(file, uploadData.uploadUrl);

      // Update store images
      await updateStoreImages(selectedImageType, uploadData.uploadUrl);

      // Refresh images
      await fetchStoreImages();

      // Notify parent component
      if (onImagesUpdated) {
        onImagesUpdated();
      }

    } catch (error) {
      console.error('Upload error:', error);
      setError('Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      await handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      await handleFileUpload(files[0]);
    }
  };

  const deleteImage = async (imageType: string, imageUrl: string) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      await apiRequest(API_CONFIG.ENDPOINTS.RETAIL.VENDOR_IMAGE_DELETE(vendorId), {
        method: 'POST',
        body: JSON.stringify({
          imageType,
          imageUrl
        })
      });

      await fetchStoreImages();
      
      // Notify parent component
      if (onImagesUpdated) {
        onImagesUpdated();
      }
    } catch (error) {
      console.error('Delete error:', error);
      setError('Failed to delete image');
    }
  };

  const reorderCarousel = async (documentIds: string[]) => {
    try {
      await apiRequest(API_CONFIG.ENDPOINTS.RETAIL.VENDOR_CAROUSEL_REORDER(vendorId), {
        method: 'PUT',
        body: JSON.stringify({ documentIds })
      });
      await fetchStoreImages();
      
      // Notify parent component
      if (onImagesUpdated) {
        onImagesUpdated();
      }
    } catch (error) {
      console.error('Reorder error:', error);
      setError('Failed to reorder carousel images');
    }
  };

  const moveImage = (fromIndex: number, toIndex: number) => {
    const newCarousel = [...images.carousel];
    const [movedImage] = newCarousel.splice(fromIndex, 1);
    newCarousel.splice(toIndex, 0, movedImage);
    reorderCarousel(newCarousel);
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin h-8 w-8 border-b-2 border-green-600 rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-6xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Manage Store Images</h2>
            <p className="text-sm text-gray-600">{storeName}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded mb-4">
            {error}
          </div>
        )}

        {/* Image Type Selector */}
        <div className="flex space-x-2 mb-6">
          {(['logo', 'banner', 'carousel', 'gallery'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setSelectedImageType(type)}
              className={`px-4 py-2 rounded-lg font-medium capitalize ${
                selectedImageType === type
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {/* Upload Area */}
        <div className="mb-8">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center ${
              dragOver ? 'border-green-500 bg-green-50' : 'border-gray-300'
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleFileDrop}
          >
            <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <div className="text-lg font-medium text-gray-900 mb-2">
              Upload {selectedImageType} image
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Drag and drop an image here, or click to select
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
              id="image-upload"
              disabled={uploading}
            />
            <label
              htmlFor="image-upload"
              className={`inline-flex items-center px-4 py-2 rounded-lg font-medium cursor-pointer ${
                uploading
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {uploading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-b-2 border-white rounded-full mr-2"></div>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Choose File
                </>
              )}
            </label>
          </div>
        </div>

        {/* Image Display */}
        <div className="space-y-8">
          {/* Logo */}
          {selectedImageType === 'logo' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Logo</h3>
              {images.logo ? (
                <div className="relative inline-block">
                  <img
                    src={images.logo}
                    alt="Logo"
                    className="h-32 w-32 object-cover rounded-lg border"
                  />
                  <button
                    onClick={() => deleteImage('logo', images.logo!)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="h-32 w-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500">
                  No logo
                </div>
              )}
            </div>
          )}

          {/* Banner */}
          {selectedImageType === 'banner' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Banner</h3>
              {images.banner ? (
                <div className="relative inline-block">
                  <img
                    src={images.banner}
                    alt="Banner"
                    className="h-32 w-96 object-cover rounded-lg border"
                  />
                  <button
                    onClick={() => deleteImage('banner', images.banner!)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="h-32 w-96 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500">
                  No banner
                </div>
              )}
            </div>
          )}

          {/* Carousel */}
          {selectedImageType === 'carousel' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Carousel Images ({images.carousel?.length || 0})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.carousel && images.carousel.length > 0 ? (
                  images.carousel.map((image, index) => (
                    <div key={`carousel-${index}`} className="relative group">
                      <img
                        src={image}
                        alt={`Carousel ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg border"
                      />
                      {/* Move left */}
                      {index > 0 && (
                        <button
                          onClick={() => moveImage(index, index - 1)}
                          className="absolute left-2 top-2 bg-green-500 text-white rounded-full p-1 hover:bg-green-600"
                          title="Move left"
                        >
                          <Move className="h-4 w-4 rotate-90" />
                        </button>
                      )}
                      {/* Move right */}
                      {index < images.carousel.length - 1 && (
                        <button
                          onClick={() => moveImage(index, index + 1)}
                          className="absolute right-2 top-2 bg-green-500 text-white rounded-full p-1 hover:bg-green-600"
                          title="Move right"
                        >
                          <Move className="h-4 w-4 -rotate-90" />
                        </button>
                      )}
                      {/* Delete button */}
                      <button
                        onClick={() => deleteImage('carousel', image)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded">
                        {index + 1}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center text-gray-500 py-8">
                    No carousel images uploaded yet
                  </div>
                )}
                <div className="h-48 w-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500">
                  <Plus className="h-8 w-8" />
                </div>
              </div>
            </div>
          )}

          {/* Gallery */}
          {selectedImageType === 'gallery' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Gallery Images ({images.gallery?.length || 0})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {images.gallery && images.gallery.length > 0 ? (
                  images.gallery.map((image, index) => (
                    <div key={`gallery-${index}`} className="relative group">
                      <img
                        src={image}
                        alt={`Gallery ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg border"
                      />
                      {/* Delete button */}
                      <button
                        onClick={() => deleteImage('gallery', image)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center text-gray-500 py-8">
                    No gallery images uploaded yet
                  </div>
                )}
                <div className="h-48 w-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-500">
                  <Plus className="h-8 w-8" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 