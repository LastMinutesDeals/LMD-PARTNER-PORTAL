'use client';

import { useState, useCallback } from 'react';
import { Upload, X, Star, StarOff, Trash2, Image as ImageIcon, Video } from 'lucide-react';
import { API_CONFIG, getDefaultHeaders } from '../config/api';
import Image from 'next/image';
import { avifToJpg } from '../lib/utils';

interface MediaData {
  url: string;
  type?: 'image' | 'video';
  is_primary: boolean;
  orientation?: 'horizontal' | 'vertical' | 'square';
}

// Legacy image data format
interface ImageData {
  url: string;
  is_primary: boolean;
  orientation?: 'horizontal' | 'vertical' | 'square';
}

interface MultipleImageUploadProps {
  // Support both legacy and new props
  images?: ImageData[];
  media?: MediaData[];
  onChange: (data: ImageData[] | MediaData[]) => void;
  onError?: (error: string) => void;
  uploadUrl: string;
  maxSize?: number;
  maxVideoSize?: number;
  allowImages?: boolean;
  allowVideos?: boolean;
  allowedImageTypes?: string[];
  allowedVideoTypes?: string[];
  className?: string;
  disabled?: boolean;
  maxImages?: number;
  maxFiles?: number;
}

export default function MultipleImageUpload({
  images: imagesProp,
  media: mediaProp,
  onChange,
  onError,
  uploadUrl,
  // FIX: Use the correct separated size limits from config
  maxSize = API_CONFIG.UPLOAD.MAX_FILE_SIZE,
  maxVideoSize = API_CONFIG.UPLOAD.MAX_VIDEO_FILE_SIZE,
  allowImages = true,
  allowVideos = false, // Default false for backward compatibility
  // FIX: Use ALLOWED_IMAGE_TYPES which now only contains image/* types
  allowedImageTypes = API_CONFIG.UPLOAD.ALLOWED_IMAGE_TYPES,
  // FIX: Use the new dedicated ALLOWED_VIDEO_TYPES list
  allowedVideoTypes = API_CONFIG.UPLOAD.ALLOWED_VIDEO_TYPES,
  className = '',
  disabled = false,
  maxImages,
  maxFiles,
}: MultipleImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});

  // Determine if we're in legacy mode (using images prop) vs new mode (using media prop)
  const isLegacyMode = imagesProp !== undefined && mediaProp === undefined;

  // Use maxImages for legacy mode, maxFiles for new mode
  const maxCount = isLegacyMode ? (maxImages || 10) : (maxFiles || 10);

  // When media prop is explicitly provided, enable videos by default
  const videosEnabled = mediaProp !== undefined ? true : allowVideos;

  // Convert legacy images to media format for internal use
  const convertImagesToMedia = (images: ImageData[]): MediaData[] => {
    if (!images || !Array.isArray(images)) return [];
    return images.map(img => ({
      ...img,
      type: 'image' as const,
    }));
  };

  // Convert media back to legacy images format
  const convertMediaToImages = (media: MediaData[]): ImageData[] => {
    if (!media || !Array.isArray(media)) return [];
    return media.map(({ url, is_primary, orientation }) => ({
      url,
      is_primary,
      orientation,
    }));
  };

  // Get current media data
  const media = mediaProp || convertImagesToMedia(imagesProp || []);

  const getAllowedTypes = useCallback(() => {
    const types: string[] = [];
    if (allowImages) types.push(...allowedImageTypes);
    if (videosEnabled) types.push(...allowedVideoTypes);
    return types;
  }, [allowImages, videosEnabled, allowedImageTypes, allowedVideoTypes]);

  // FIX: Check video types FIRST (before image types) so videos are never misclassified as images
  const getFileType = useCallback((file: File): 'image' | 'video' | null => {
    // Check video first — videos must be enabled and match the video list
    if (videosEnabled && allowedVideoTypes.includes(file.type)) return 'video';
    // Then check image — must match the image-only list
    if (allowImages && allowedImageTypes.includes(file.type)) return 'image';
    return null;
  }, [allowImages, videosEnabled, allowedImageTypes, allowedVideoTypes]);

  // FIX: Get the correct size limit based on file type
  const getMaxSizeForFile = useCallback((file: File): number => {
    const fileType = getFileType(file);
    return fileType === 'video' ? maxVideoSize : maxSize;
  }, [getFileType, maxSize, maxVideoSize]);

  const uploadSingleFile = useCallback(async (origFile: File, fileIndex: number, totalFiles: number): Promise<MediaData | null> => {
    let file = origFile;
    try { file = await avifToJpg(origFile); } catch (e) {
      onError?.(`File "${origFile.name}": ${e instanceof Error ? e.message : 'AVIF conversion failed'}`);
      return null;
    }
    const fileType = getFileType(file);

    if (!fileType) {
      const allowedTypesDisplay: string[] = [];
      if (allowImages) allowedTypesDisplay.push('Images');
      if (videosEnabled) allowedTypesDisplay.push('Videos');
      console.error('File type not allowed:', file.type);
      onError?.(`File "${file.name}": Please select a valid ${allowedTypesDisplay.join(' or ')} file. Received: ${file.type}`);
      return null;
    }

    // FIX: Use the correct size limit for this file type
    const fileSizeLimit = getMaxSizeForFile(file);
    if (file.size > fileSizeLimit) {
      const limitMB = Math.round(fileSizeLimit / (1024 * 1024));
      onError?.(`File "${file.name}": File size must be less than ${limitMB}MB`);
      return null;
    }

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
    const fileKey = `${file.name}-${fileIndex}`;

    try {
      setUploadProgress(prev => ({ ...prev, [fileKey]: 10 }));

      // FIX: Send fileType so the backend knows whether to allow image/* or video/* content types
      const presignedResponse = await fetch(uploadUrl, {
        method: 'POST',
        headers: getDefaultHeaders(),
        body: JSON.stringify({
          fileName: `${Date.now()}-${fileIndex}-${sanitizedFileName}`,
          contentType: file.type,
          fileType, // 'image' | 'video' — lets backend route to the correct whitelist
        }),
      });

      setUploadProgress(prev => ({ ...prev, [fileKey]: 30 }));

      if (!presignedResponse.ok) {
        const errorData = await presignedResponse.json();
        console.error('Backend error response:', errorData);
        throw new Error(errorData.message || 'Failed to get upload URL');
      }

      const presignedData = await presignedResponse.json();
      if (!presignedData.success) {
        throw new Error(presignedData.message || 'Failed to get upload URL');
      }

      const { uploadUrl: s3UploadUrl, key } = presignedData.data;

      setUploadProgress(prev => ({ ...prev, [fileKey]: 50 }));

      const uploadResponse = await fetch(s3UploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      setUploadProgress(prev => ({ ...prev, [fileKey]: 90 }));

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('S3 Upload Error:', uploadResponse.status, errorText);
        throw new Error(`Failed to upload file to S3 (${uploadResponse.status})`);
      }

      setUploadProgress(prev => ({ ...prev, [fileKey]: 100 }));

      const s3Url = `https://${API_CONFIG.S3.BUCKET_NAME}.s3.${API_CONFIG.S3.REGION}.amazonaws.com/${key}`;
      const newMedia: MediaData = {
        url: s3Url,
        type: fileType,
        is_primary: media.length === 0 && fileIndex === 0,
        orientation: 'horizontal',
      };

      // Remove progress for this file after a short delay
      setTimeout(() => {
        setUploadProgress(prev => {
          const updated = { ...prev };
          delete updated[fileKey];
          return updated;
        });
      }, 500);

      return newMedia;
    } catch (error) {
      console.error('Upload error:', error);
      onError?.(`File "${file.name}": ${error instanceof Error ? error.message : 'Failed to upload file'}`);
      setUploadProgress(prev => {
        const updated = { ...prev };
        delete updated[fileKey];
        return updated;
      });
      return null;
    }
  }, [getFileType, getMaxSizeForFile, onError, uploadUrl, media]);

  const handleFileSelect = useCallback(async (files: FileList | File | null) => {
    if (!files) return;

    const fileArray = files instanceof FileList ? Array.from(files) : [files];

    if (fileArray.length === 0) return;

    const totalAfterAdd = media.length + fileArray.length;
    if (totalAfterAdd > maxCount) {
      const allowed = maxCount - media.length;
      onError?.(`Maximum ${maxCount} files allowed. You can add ${allowed} more file${allowed !== 1 ? 's' : ''}.`);
      return;
    }

    // FIX: Use getMaxSizeForFile per file so videos get the video size limit
    const validFiles = fileArray.filter(file => {
      const fileType = getFileType(file);
      if (!fileType) {
        const allowedTypesDisplay: string[] = [];
        if (allowImages) allowedTypesDisplay.push('Images');
        if (videosEnabled) allowedTypesDisplay.push('Videos');
        onError?.(`File "${file.name}": Invalid file type. Expected: ${allowedTypesDisplay.join(' or ')}`);
        return false;
      }
      const fileSizeLimit = getMaxSizeForFile(file);
      if (file.size > fileSizeLimit) {
        const limitMB = Math.round(fileSizeLimit / (1024 * 1024));
        onError?.(`File "${file.name}": File size must be less than ${limitMB}MB`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    setUploading(true);
    onError?.('');

    const uploadedMedia: MediaData[] = [];
    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      const newMedia = await uploadSingleFile(file, i, validFiles.length);
      if (newMedia) {
        uploadedMedia.push(newMedia);
      }
    }

    if (uploadedMedia.length > 0) {
      const updatedMedia = [...media, ...uploadedMedia];

      if (isLegacyMode) {
        onChange(convertMediaToImages(updatedMedia));
      } else {
        onChange(updatedMedia);
      }
    }

    setUploading(false);
  }, [media, maxCount, getFileType, getMaxSizeForFile, onError, uploadSingleFile, onChange, isLegacyMode]);

  const removeMedia = useCallback((index: number) => {
    const updatedMedia = media.filter((_, i) => i !== index);

    if (media[index].is_primary && updatedMedia.length > 0) {
      updatedMedia[0].is_primary = true;
    }

    if (isLegacyMode) {
      onChange(convertMediaToImages(updatedMedia));
    } else {
      onChange(updatedMedia);
    }
  }, [media, onChange, isLegacyMode]);

  const setPrimaryMedia = useCallback((index: number) => {
    const updatedMedia = media.map((item, i) => ({
      ...item,
      is_primary: i === index,
    }));

    if (isLegacyMode) {
      onChange(convertMediaToImages(updatedMedia));
    } else {
      onChange(updatedMedia);
    }
  }, [media, onChange, isLegacyMode]);

  const updateOrientation = useCallback((index: number, orientation: 'horizontal' | 'vertical' | 'square') => {
    const updatedMedia = media.map((item, i) => ({
      ...item,
      orientation: i === index ? orientation : item.orientation,
    }));

    if (isLegacyMode) {
      onChange(convertMediaToImages(updatedMedia));
    } else {
      onChange(updatedMedia);
    }
  }, [media, onChange, isLegacyMode]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files);
    }
  }, [handleFileSelect]);

  const isVideoItem = (item: MediaData) =>
    item.type === 'video' ||
    (!item.type && /\.(mp4|webm|ogg|mov|avi|mpeg|mkv)(\?|$)/i.test(item.url));

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Media Grid */}
      {media.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {media.map((item, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square rounded-lg overflow-hidden border-2 border-gray-200">
                {isVideoItem(item) ? (
                  <video
                    src={item.url}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    controls={false}
                  >
                    Your browser does not support the video tag.
                  </video>
                ) : item.url.includes('s3.') || item.url.includes('amazonaws.com') ? (
                  <img
                    src={item.url}
                    alt={`Media ${index + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <Image
                    src={item.url}
                    alt={`Media ${index + 1}`}
                    width={200}
                    height={200}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              {/* Overlay with actions */}
              <div className="absolute inset-0 bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col gap-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setPrimaryMedia(index)}
                      className={`p-2 rounded-full ${
                        item.is_primary
                          ? 'bg-yellow-500 text-white'
                          : 'bg-white text-gray-700 hover:bg-yellow-500 hover:text-white'
                      } transition-colors`}
                      title={item.is_primary ? 'Primary Media' : 'Set as Primary'}
                    >
                      {item.is_primary ? <Star className="w-4 h-4" /> : <StarOff className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeMedia(index)}
                      className="p-2 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                      title="Remove Media"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-white rounded-lg shadow-lg p-2">
                    <div className="text-xs text-gray-600 mb-1 text-center">Orientation</div>
                    <select
                      value={item.orientation || 'horizontal'}
                      onChange={(e) => updateOrientation(index, e.target.value as 'horizontal' | 'vertical' | 'square')}
                      className="text-xs border border-gray-300 rounded px-2 py-1 bg-white"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <option value="horizontal">Horizontal</option>
                      <option value="vertical">Vertical</option>
                      <option value="square">Square</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Primary indicator */}
              {item.is_primary && (
                <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                  Primary
                </div>
              )}

              {/* Media type + orientation indicator */}
              <div className="absolute bottom-2 left-2 bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                {isVideoItem(item) ? '📹' : '🖼️'} {item.orientation || 'horizontal'}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Area */}
      {media.length < maxCount && (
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
            onChange={(e) => handleFileSelect(e.target.files)}
            className="hidden"
            id="multiple-media-upload"
            disabled={disabled || uploading}
            multiple={true}
          />
          <label
            htmlFor="multiple-media-upload"
            className={`flex flex-col items-center ${
              disabled || uploading ? 'cursor-not-allowed' : 'cursor-pointer'
            }`}
          >
            <div className="flex gap-2 mb-2">
              {allowImages && <ImageIcon className="w-8 h-8 text-gray-400" />}
              {videosEnabled && <Video className="w-8 h-8 text-gray-400" />}
            </div>
            <span className="text-sm text-gray-600 mb-1">
              {uploading
                ? 'Uploading...'
                : 'Click to upload or drag and drop multiple files'}
            </span>
            <span className="text-xs text-gray-500">
              {allowImages && videosEnabled
                ? `Images (max ${Math.round(maxSize / (1024 * 1024))}MB) & Videos (max ${Math.round(maxVideoSize / (1024 * 1024))}MB)`
                : allowImages
                ? `Images only — max ${Math.round(maxSize / (1024 * 1024))}MB`
                : `Videos only — max ${Math.round(maxVideoSize / (1024 * 1024))}MB`}
            </span>
            <span className="text-xs text-gray-500 mt-1">
              {media.length} of {maxCount} files
            </span>
            {Object.keys(uploadProgress).length > 0 && (
              <div className="mt-2 space-y-1 w-full max-w-xs">
                {Object.entries(uploadProgress).map(([fileName, progress]) => (
                  <div key={fileName} className="w-full">
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span className="truncate max-w-[200px]">{fileName.split('-')[0]}</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </label>
        </div>
      )}

      {/* Help text */}
      <div className="text-xs text-gray-500">
        <p>• You can select multiple files at once (Ctrl/Cmd + Click or drag multiple files)</p>
        <p>• First uploaded file will be set as primary automatically</p>
        <p>• Click the star icon to set any file as primary</p>
        <p>• Hover over items to see action buttons and orientation selector</p>
        {videosEnabled && <p>• Videos and images can be mixed together</p>}
        <p>• Set orientation to help with display optimization</p>
      </div>
    </div>
  );
}