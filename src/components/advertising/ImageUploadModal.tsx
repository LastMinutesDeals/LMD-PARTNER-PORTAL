'use client';

import { useState } from 'react';
import { X, Upload } from 'lucide-react';
import { apiRequest, API_CONFIG, buildS3Url } from '../../config/api';

interface ImageUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'banner' | 'carousel';
  onSuccess: () => void;
}

export default function ImageUploadModal({ isOpen, onClose, type, onSuccess }: ImageUploadModalProps) {
  const [uploading, setUploading] = useState(false);



  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploading(true);
      
      // Generate upload URL and get the response directly
      const uploadUrlResponse = await apiRequest(API_CONFIG.ENDPOINTS.RETAIL.ADVERTISING.UPLOAD_URL, {
        method: 'POST',
        body: JSON.stringify({
          fileName: `${type}-${Date.now()}.jpg`,
          contentType: 'image/jpeg',
          imageType: type,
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

      if (uploadResponse.ok) {
        // Construct the proper S3 URL using the helper function
        const imageUrl = buildS3Url(uploadKey);
        console.log('Uploaded image URL:', imageUrl);
        onSuccess();
        onClose();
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black bg-opacity-50" onClick={onClose}></div>

      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-lg m-4">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Upload {type.charAt(0).toUpperCase() + type.slice(1)} Image
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Image *
                </label>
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
                {uploading && (
                  <div className="mt-2 text-sm text-gray-500">
                    Uploading...
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>

  );
} 