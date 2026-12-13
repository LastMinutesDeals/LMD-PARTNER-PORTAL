'use client';

import { ImageIcon, Video } from 'lucide-react';
import MultipleMediaUpload from '../../../../../components/MultipleImageUpload';
import { buildApiUrl } from '../../../../../config/api';

interface MediaData {
  url: string;
  type?: 'image' | 'video';
  is_primary: boolean;
  orientation?: 'horizontal' | 'vertical' | 'square';
}

interface ProductImagesProps {
  images: MediaData[];
  onImagesChange: (images: MediaData[]) => void;
}

export default function ProductImages({ images, onImagesChange }: ProductImagesProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <ImageIcon className="h-5 w-5 text-blue-600" />
        <Video className="h-5 w-5 text-purple-600" />
        <h2 className="text-lg font-semibold text-gray-900">Product Media</h2>
      </div>

      <MultipleMediaUpload
        media={images}
        onChange={onImagesChange}
        uploadUrl={buildApiUrl('/lmd/api/v1/retail/products/upload-url')}
        onError={(error) => console.error('Media upload error:', error)}
        maxFiles={25}
        maxSize={100 * 1024 * 1024} 
        allowImages={true}
        allowVideos={true}
      />

      <p className="text-sm text-gray-500 mt-3">
        Upload high-quality images and videos of your product. The first media file will be the primary one.
      </p>
    </div>
  );
}