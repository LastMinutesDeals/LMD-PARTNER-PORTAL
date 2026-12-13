"use client";

import React, { useState, useRef } from 'react';
import { Upload, X, Plus, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import toast from 'react-hot-toast';
import { API_CONFIG } from '@/config/api';

interface MenuUploadProps {
  restaurantId: string;
  onMenuImagesUpdate: (images: string[]) => void;
  existingMenuImages?: string[];
}

const MenuUpload: React.FC<MenuUploadProps> = ({ 
  restaurantId, 
  onMenuImagesUpdate, 
  existingMenuImages = [] 
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    // Validate files
    const validFiles = files.filter(file => {
      const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type);
      const isValidSize = file.size <= 10 * 1024 * 1024; // 10MB limit
      
      if (!isValidType) {
        toast.error(`${file.name} is not a valid image type`);
        return false;
      }
      if (!isValidSize) {
        toast.error(`${file.name} is too large (max 10MB)`);
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    await uploadFiles(validFiles);
  };

  const uploadFiles = async (files: File[]) => {
    setUploading(true);
    setUploadProgress(0);

    try {
             // Step 1: Generate presigned URLs for all files
       const uploadRequests = files.map(file => ({
         name: file.name,
         contentType: file.type
       }));

               const presignedResponse = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/restaurants/restaurants/upload-urls/menu/batch`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
          },
          body: JSON.stringify({
            files: uploadRequests
          })
        });

      if (!presignedResponse.ok) {
        throw new Error('Failed to generate upload URLs');
      }

      const presignedData = await presignedResponse.json();
      if (!presignedData.success) {
        throw new Error(presignedData.message || 'Failed to generate upload URLs');
      }

      const presignedUrls = presignedData.data;
      const uploadedUrls: string[] = [];

             // Step 2: Upload each file to S3 using presigned URLs
       for (let i = 0; i < files.length; i++) {
         const file = files[i];
         const { url: presignedUrl, key } = presignedUrls[i];

         try {
           const uploadResponse = await fetch(presignedUrl, {
             method: 'PUT',
             body: file,
             headers: {
               'Content-Type': file.type,
             },
           });

           if (!uploadResponse.ok) {
             throw new Error(`Failed to upload ${file.name}`);
           }

                       // Construct clean S3 URL from key
            const cleanUrl = `https://lastminutessdeal.s3.ap-south-1.amazonaws.com/${key}`;
           uploadedUrls.push(cleanUrl);
           
           // Update progress
           setUploadProgress(((i + 1) / files.length) * 100);
         } catch (error) {
           console.error(`Error uploading ${file.name}:`, error);
           toast.error(`Failed to upload ${file.name}`);
         }
       }

      // Step 3: Update restaurant with new menu images
      if (uploadedUrls.length > 0) {
        const updatedMenuImages = [...existingMenuImages, ...uploadedUrls];
        
                 const updateResponse = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/restaurants/restaurants/${restaurantId}/images`, {
           method: 'PUT',
           headers: {
             'Content-Type': 'application/json',
             'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
           },
           body: JSON.stringify({
             menuImages: updatedMenuImages
           })
         });

        if (!updateResponse.ok) {
          throw new Error('Failed to update restaurant menu images');
        }

        const updateData = await updateResponse.json();
        if (updateData.success) {
          toast.success(`Successfully uploaded ${uploadedUrls.length} menu image(s)`);
          onMenuImagesUpdate(updatedMenuImages);
        } else {
          throw new Error(updateData.message || 'Failed to update restaurant menu images');
        }
      }

    } catch (error) {
      console.error('Upload error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to upload menu images');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const removeMenuImage = async (imageUrl: string) => {
    try {
      const updatedMenuImages = existingMenuImages.filter(img => img !== imageUrl);
      
             const response = await fetch(`${API_CONFIG.BASE_URL}/lmd/api/v1/restaurants/restaurants/${restaurantId}/images`, {
         method: 'PUT',
         headers: {
           'Content-Type': 'application/json',
           'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
         },
         body: JSON.stringify({
           menuImages: updatedMenuImages
         })
       });

      if (!response.ok) {
        throw new Error('Failed to remove menu image');
      }

      const data = await response.json();
      if (data.success) {
        toast.success('Menu image removed successfully');
        onMenuImagesUpdate(updatedMenuImages);
      } else {
        throw new Error(data.message || 'Failed to remove menu image');
      }
    } catch (error) {
      console.error('Remove error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to remove menu image');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5" />
          Menu Images
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload Section */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          <div className="space-y-2">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <div className="text-sm text-gray-600">
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="mt-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                {uploading ? 'Uploading...' : 'Upload Menu Images'}
              </Button>
            </div>
            <p className="text-xs text-gray-500">
              PNG, JPG, WebP up to 10MB each
            </p>
          </div>

          {/* Upload Progress */}
          {uploading && (
            <div className="mt-4 space-y-2">
              <Progress value={uploadProgress} className="w-full" />
              <p className="text-sm text-gray-600">
                Uploading... {Math.round(uploadProgress)}%
              </p>
            </div>
          )}
        </div>

        {/* Existing Menu Images */}
        {existingMenuImages.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Current Menu Images</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {existingMenuImages.map((imageUrl, index) => (
                <div key={index} className="relative group">
                  <img
                    src={imageUrl}
                    alt={`Menu ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                  <button
                    onClick={() => removeMenuImage(imageUrl)}
                    className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    title="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MenuUpload;
