'use client';

import { useState, useCallback } from 'react';
import { Upload, X, Image as ImageIcon, Video } from 'lucide-react';
import { API_CONFIG, getDefaultHeaders } from '../config/api';
import Image from 'next/image';

interface SingleMediaUploadProps {
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  onChange: (mediaUrl: string | null, mediaType: 'image' | 'video' | null) => void;
  onError?: (error: string) => void;
  uploadUrl: string;
  maxSize?: number;
  allowImages?: boolean;
  allowVideos?: boolean;
  allowedImageTypes?: string[];
  allowedVideoTypes?: string[];
  className?: string;
  disabled?: boolean;
}

export default function SingleMediaUpload({
  mediaUrl,
  mediaType,
  onChange,
  onError,
  uploadUrl,
  maxSize = API_CONFIG.UPLOAD.MAX_FILE_SIZE,
  allowImages = true,
  allowVideos = true,
  allowedImageTypes = [...API_CONFIG.UPLOAD.ALLOWED_IMAGE_TYPES, 'image/svg+xml'],
  allowedVideoTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'],
  className = '',
  disabled = false,
}: SingleMediaUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const getAllowedTypes = useCallback(() => {
    const types = [];
    if (allowImages) types.push(...allowedImageTypes);
    if (allowVideos) types.push(...allowedVideoTypes);
    return types;
  }, [allowImages, allowVideos, allowedImageTypes, allowedVideoTypes]);

  const getFileType = useCallback((file: File): 'image' | 'video' | null => {
    if (allowedImageTypes.includes(file.type)) return 'image';
    if (allowedVideoTypes.includes(file.type)) return 'video';
    return null;
  }, [allowedImageTypes, allowedVideoTypes]);

  const handleFileSelect = useCallback(async (file: File | null) => {
    if (!file) return;

    const fileType = getFileType(file);
    
    if (!fileType) {
      const allowedTypesDisplay = [];
      if (allowImages) allowedTypesDisplay.push('Images');
      if (allowVideos) allowedTypesDisplay.push('Videos');
      onError?.(`Please select a valid ${allowedTypesDisplay.join(' or ')} file`);
      return;
    }

    if (file.size > maxSize) {
      onError?.(`File size must be less than ${Math.round(maxSize / (1024 * 1024))}MB`);
      return;
    }

    setUploading(true);
    onError?.('');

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

      const { uploadUrl: s3UploadUrl, key, publicUrl } = presignedData.data;

      const uploadResponse = await fetch(s3UploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('S3 Upload Error:', uploadResponse.status, errorText);
        throw new Error(`Failed to upload file to S3 (${uploadResponse.status})`);
      }

      const finalUrl = publicUrl || `https://${API_CONFIG.S3.BUCKET_NAME}.s3.${API_CONFIG.S3.REGION}.amazonaws.com/${key}`;
      onChange(finalUrl, fileType);
    } catch (error) {
      console.error('Upload error:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to upload file');
    } finally {
      setUploading(false);
    }
  }, [getFileType, allowImages, allowVideos, maxSize, onError, uploadUrl, onChange]);

  const removeMedia = useCallback(() => {
    onChange(null, null);
  }, [onChange]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }, [handleFileSelect]);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Media Preview */}
      {mediaUrl && mediaUrl.trim() !== '' && (
        <div className="relative group">
          <div className="aspect-video rounded-lg overflow-hidden border-2 border-gray-200">
            {mediaType === 'video' ? (
              <video
                src={mediaUrl}
                controls
                className="w-full h-full object-cover"
              >
                Your browser does not support the video tag.
              </video>
            ) : (
              <Image
                src={mediaUrl}
                alt="Media preview"
                width={400}
                height={225}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          
          {/* Remove button */}
          <button
            type="button"
            onClick={removeMedia}
            className="absolute top-2 right-2 p-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
            title="Remove Media"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Media type indicator */}
          <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium">
            {mediaType === 'video' ? '📹 Video' : '🖼️ Image'}
          </div>
        </div>
      )}

      {/* Upload Area */}
      {(!mediaUrl || mediaUrl.trim() === '') && (
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            dragActive 
              ? 'border-blue-500 bg-blue-50' 
              : 'border-gray-300 hover:border-gray-400'
          } ${disabled || uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept={getAllowedTypes().join(',')}
            onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
            className="hidden"
            id="single-media-upload"
            disabled={disabled || uploading}
          />
          <label
            htmlFor="single-media-upload"
            className={`flex flex-col items-center ${
              disabled || uploading ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <div className="flex gap-2 mb-2">
              {allowImages && <ImageIcon className="w-8 h-8 text-gray-400" />}
              {allowVideos && <Video className="w-8 h-8 text-gray-400" />}
            </div>
            <span className="text-sm text-gray-600 mb-1">
              {uploading 
                ? 'Uploading...' 
                : 'Click to upload or drag and drop'
              }
            </span>
            <span className="text-xs text-gray-500">
              {allowImages && allowVideos && 'Images & Videos'}
              {allowImages && !allowVideos && 'Images only'}
              {!allowImages && allowVideos && 'Videos only'}
              {' - Max '}{Math.round(maxSize / (1024 * 1024))}MB
            </span>
          </label>
        </div>
      )}

      {/* Replace Media Button */}
      {mediaUrl && mediaUrl.trim() !== '' && (
        <div>
          <input
            type="file"
            accept={getAllowedTypes().join(',')}
            onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
            className="hidden"
            id="replace-media-upload"
            disabled={disabled || uploading}
          />
          <label
            htmlFor="replace-media-upload"
            className={`inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors ${
              disabled || uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <Upload className="w-4 h-4" />
            {uploading ? 'Uploading...' : 'Replace Media'}
          </label>
        </div>
      )}
    </div>
  );
}