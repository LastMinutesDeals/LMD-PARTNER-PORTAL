'use client';

import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { API_CONFIG, getDefaultHeaders } from '../config/api';
import Image from 'next/image';
import { avifToJpg } from '../lib/utils';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  onError?: (error: string) => void;
  uploadUrl: string;
  maxSize?: number; // in bytes
  allowedTypes?: string[];
  className?: string;
  previewClassName?: string;
  disabled?: boolean;
}

export default function ImageUpload({
  value,
  onChange,
  onError,
  uploadUrl,
  maxSize = API_CONFIG.UPLOAD.MAX_FILE_SIZE,
  allowedTypes = API_CONFIG.UPLOAD.ALLOWED_IMAGE_TYPES,
  className = '',
  previewClassName = 'w-full h-32 object-cover rounded-lg',
  disabled = false,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>(value || '');

  const handleFileSelect = async (picked: File | null) => {
    if (!picked) return;
    let file = picked;

    // Validate file type
    if (!allowedTypes.includes(file.type)) {
      onError?.(`Please select a valid image file (${allowedTypes.map(type => type.split('/')[1].toUpperCase()).join(', ')})`);
      return;
    }

    // Validate file size
    if (file.size > maxSize) {
      onError?.(`Image size must be less than ${Math.round(maxSize / (1024 * 1024))}MB`);
      return;
    }

    setUploading(true);
    onError?.('');
    try { file = await avifToJpg(picked); } catch (e) {
      onError?.(e instanceof Error ? e.message : 'AVIF conversion failed');
      setUploading(false);
      return;
    }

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
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Step 1: Get presigned URL from backend
      const presignedResponse = await fetch(uploadUrl, {
        method: 'POST',
        headers: getDefaultHeaders(),
        body: JSON.stringify({
          fileName: `${Date.now()}-${sanitizedFileName}`,
          contentType: file.type,
        }),
      });

      if (!presignedResponse.ok) {
        const errorData = await presignedResponse.json();
        throw new Error(errorData.message || 'Failed to get upload URL');
      }

      const presignedData = await presignedResponse.json();
      if (!presignedData.success) {
        throw new Error(presignedData.message || 'Failed to get upload URL');
      }

      const { uploadUrl: s3UploadUrl, key } = presignedData.data;

      // Step 2: Upload file directly to S3 using presigned URL
      // Note: Don't add Authorization header - presigned URLs are already signed
      const uploadResponse = await fetch(s3UploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
          // Remove Authorization header - presigned URLs don't need it
        },
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('S3 Upload Error:', uploadResponse.status, errorText);
        throw new Error(`Failed to upload image to S3 (${uploadResponse.status})`);
      }

      // Step 3: Generate the S3 URL
      const s3Url = `https://${API_CONFIG.S3.BUCKET_NAME}.s3.${API_CONFIG.S3.REGION}.amazonaws.com/${key}`;
      onChange(s3Url);
    } catch (error) {
      console.error('Upload error:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to upload image');
      setPreview(value || '');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = () => {
    setPreview('');
    onChange('');
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {preview && (
        <div className="relative">
          <Image
            src={preview}
            alt="Preview"
            width={400}
            height={128}
            className={previewClassName}
          />
          <button
            type="button"
            onClick={removeImage}
            disabled={disabled}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
        <input
          type="file"
          accept={allowedTypes.join(',')}
          onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
          className="hidden"
          id="image-upload"
          disabled={disabled || uploading}
        />
        <label
          htmlFor="image-upload"
          className={`cursor-pointer flex flex-col items-center ${
            disabled || uploading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Upload className="w-6 h-6 text-gray-400 mb-2" />
          <span className="text-sm text-gray-600">
            {uploading 
              ? 'Uploading...' 
              : `Click to upload image (${allowedTypes.map(type => type.split('/')[1].toUpperCase()).join(', ')} - Max ${Math.round(maxSize / (1024 * 1024))}MB)`
            }
          </span>
        </label>
      </div>
    </div>
  );
} 