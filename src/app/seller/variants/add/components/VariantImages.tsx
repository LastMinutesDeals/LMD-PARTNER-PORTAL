'use client';

import { useState } from 'react';
import { Image, Library, Video as VideoIcon } from 'lucide-react';
import MultipleImageUpload from '../../../../../components/MultipleImageUpload';
import ContentLibraryModal from '../../../../../components/ContentLibraryModal';
import { buildApiUrl } from '../../../../../config/api';

interface MediaData {
  url: string;
  type: 'image' | 'video';
  is_primary: boolean;
  orientation?: 'horizontal' | 'vertical' | 'square';
}

interface LegacyImageData {
  url: string;
  is_primary: boolean;
  orientation?: 'horizontal' | 'vertical' | 'square';
}

interface VariantImagesProps {
  formData: {
    images: LegacyImageData[];
  };
  updateFormData: (field: any, value: any) => void;
  productId: string;
}

export default function VariantImages({ formData, updateFormData, productId }: VariantImagesProps) {
  const [showContentLibrary, setShowContentLibrary] = useState(false);

  // Helper function to detect if URL is a video
  const isVideoUrl = (url: string): boolean => {
    if (!url) return false;
    // Check file extension
    const videoExtensions = /\.(mp4|webm|ogg|mov|avi|mpeg|mkv)(\?|$)/i;
    return videoExtensions.test(url);
  };

  // Convert legacy images to media format
  const convertImagesToMedia = (images: LegacyImageData[]): MediaData[] => {
    if (!images || !Array.isArray(images)) return [];
    return images.map(img => ({
      ...img,
      type: isVideoUrl(img.url) ? 'video' as const : 'image' as const
    }));
  };

  // Convert media back to legacy format
  const convertMediaToImages = (media: MediaData[] | LegacyImageData[]): LegacyImageData[] => {
    if (!media || !Array.isArray(media)) return [];
    return media.map((item) => {
      // If it's already in legacy format (no type field), return as is
      if (!('type' in item)) {
        return item as LegacyImageData;
      }
      // Otherwise convert from MediaData to LegacyImageData
      const { url, is_primary, orientation } = item as MediaData;
      return { url, is_primary, orientation };
    });
  };

  const handleMediaChange = (data: MediaData[] | LegacyImageData[]) => {
    // Convert back to legacy format for the parent component
    const images = convertMediaToImages(data);
    updateFormData('images', images);
  };

  const handleContentLibrarySelect = (selectedImages: LegacyImageData[]) => {
    // Merge with existing images, avoiding duplicates
    const existingUrls = formData.images.map(img => img.url);
    const newImages = selectedImages.filter(img => !existingUrls.includes(img.url));
    
    if (newImages.length > 0) {
      // Keep existing images and mark them as non-primary, then add new images
      const existingImages = formData.images.map(img => ({ ...img, is_primary: false }));
      
      // Mark the first new image as primary if no existing images, otherwise keep them as non-primary
      const processedNewImages = newImages.map((img, index) => ({ 
        ...img, 
        is_primary: formData.images.length === 0 && index === 0 
      }));
      
      const mergedImages = [...existingImages, ...processedNewImages];
      updateFormData('images', mergedImages);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Image className="h-5 w-5 text-pink-600" />
        <h2 className="text-lg font-semibold text-gray-900">Variant Media</h2>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700">
              Variant Images & Videos
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowContentLibrary(true)}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <Library className="h-4 w-4 mr-2" />
                Select from Library
              </button>
            </div>
          </div>
          <MultipleImageUpload
            media={convertImagesToMedia(formData.images)}
            onChange={handleMediaChange}
            uploadUrl={buildApiUrl(`/lmd/api/v1/retail/products/${productId}/variants/upload-url`)}
            onError={(error) => console.error('Upload error:', error)}
            allowImages={true}
            allowVideos={true}
            maxFiles={25}
          />
        </div>

        {formData.images.length > 0 && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">
              Selected Media ({formData.images.length})
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {formData.images.map((item, index) => {
                // Determine if it's a video using our helper function
                const isVideo = isVideoUrl(item.url);
                
                return (
                  <div key={index} className="relative group">
                    <div className="relative aspect-video rounded-lg overflow-hidden border border-gray-200">
                      {isVideo ? (
                        <video
                          src={item.url}
                          className="w-full h-full object-cover"
                          controls
                          muted
                          playsInline
                        >
                          Your browser does not support the video tag.
                        </video>
                      ) : (
                        <img
                          src={item.url}
                          alt={`Variant media ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    
                    {/* Primary indicator */}
                    {item.is_primary && (
                      <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium shadow-lg">
                        ⭐ Primary
                      </div>
                    )}
                    
                    {/* Media type indicator */}
                    {isVideo && (
                      <div className="absolute top-2 right-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-full font-medium shadow-lg flex items-center gap-1">
                        <VideoIcon className="w-3 h-3" />
                        Video
                      </div>
                    )}
                    
                    {/* Orientation indicator */}
                    {item.orientation && (
                      <div className="absolute bottom-2 right-2 bg-gray-900/80 text-white text-xs px-2 py-1 rounded font-medium">
                        {item.orientation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/*Content Library Modal*/}
      <ContentLibraryModal
        isOpen={showContentLibrary}
        onClose={() => setShowContentLibrary(false)}
        onSelect={handleContentLibrarySelect}
        multiple={true}
        maxSelection={10}
      />
    </div>
  );
}