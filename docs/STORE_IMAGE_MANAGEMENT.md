# Store Image Management - Seller Dashboard

## Overview

The Store Image Management feature allows sellers to manage their store images through a dedicated modal interface. This feature is similar to the admin VendorImageManager but specifically designed for sellers to manage their own store images.

## Features

### Image Types Supported
- **Logo**: Single logo image for the store (recommended: square format, 200x200px)
- **Banner**: Single banner image for the store (recommended: wide format, 1200x400px)
- **Carousel**: Multiple carousel images that can be reordered (recommended: 1200x600px)
- **Gallery**: Multiple gallery images for store showcase

### Key Features
- **Drag and Drop Upload**: Easy file upload with drag and drop functionality
- **File Validation**: Automatic validation of file type and size
- **Image Reordering**: Reorder carousel images using move buttons
- **Image Deletion**: Delete individual images with confirmation
- **Real-time Updates**: Changes are reflected immediately in the store page
- **S3 Integration**: Direct upload to S3 using presigned URLs
- **Automatic Cleanup**: Old images are automatically deleted from S3 when replaced

## How to Use

### Accessing the Image Manager
1. Navigate to the **Store** page in the seller dashboard
2. Click the **"Manage Images"** button in the header or in the Store Images section
3. The image manager modal will open

### Uploading Images
1. **Select Image Type**: Choose the type of image you want to upload (logo, banner, carousel, gallery)
2. **Upload Method**: 
   - Drag and drop an image file onto the upload area
   - Or click "Choose File" to select from your computer
3. **File Requirements**:
   - Supported formats: JPEG, PNG, WebP
   - Maximum file size: 5MB
   - Recommended dimensions vary by image type

### Managing Images
- **View Images**: All uploaded images are displayed in the modal
- **Delete Images**: Click the trash icon on any image to delete it
- **Reorder Carousel**: Use the move buttons (left/right arrows) to reorder carousel images
- **Switch Types**: Use the tab buttons to switch between different image types

### Image Guidelines

#### Logo
- **Format**: Square (1:1 aspect ratio)
- **Recommended Size**: 200x200 pixels
- **File Size**: Under 1MB
- **Purpose**: Store branding and identification

#### Banner
- **Format**: Wide rectangle (3:1 aspect ratio)
- **Recommended Size**: 1200x400 pixels
- **File Size**: Under 2MB
- **Purpose**: Store header and promotional display

#### Carousel
- **Format**: Wide rectangle (2:1 aspect ratio)
- **Recommended Size**: 1200x600 pixels
- **File Size**: Under 3MB each
- **Purpose**: Featured products, promotions, store highlights
- **Limit**: Up to 10 images

#### Gallery
- **Format**: Any aspect ratio
- **Recommended Size**: 800x600 pixels
- **File Size**: Under 3MB each
- **Purpose**: Store showcase, product displays, store environment
- **Limit**: Up to 20 images

## Technical Implementation

### Components
- **StoreImageManager**: Main modal component for image management
- **Integration**: Integrated into the seller store page

### API Endpoints Used
- `GET /lmd/api/v1/retail/vendor/images/:vendor_id` - Fetch vendor images
- `POST /lmd/api/v1/retail/vendor/images/:vendor_id/upload-url` - Generate upload URL
- `PATCH /lmd/api/v1/retail/vendor/images/:vendor_id/images` - Update vendor images
- `POST /lmd/api/v1/retail/vendor/images/:vendor_id/delete` - Delete vendor image
- `PUT /lmd/api/v1/retail/vendor/images/:vendor_id/carousel/reorder` - Reorder carousel

### File Upload Process
1. **Generate Upload URL**: Request a presigned URL from the server
2. **Upload to S3**: Upload the file directly to S3 using the presigned URL
3. **Update Database**: Update the vendor store record with the new image URL
4. **Cleanup**: Remove old images from S3 if they exist

### Error Handling
- **File Type Validation**: Only image files are accepted
- **File Size Validation**: Files over 5MB are rejected
- **Upload Failures**: Clear error messages for upload issues
- **Network Errors**: Graceful handling of network connectivity issues

## User Interface

### Modal Design
- **Responsive**: Works on desktop and mobile devices
- **Tab Navigation**: Easy switching between image types
- **Visual Feedback**: Loading states and progress indicators
- **Confirmation Dialogs**: Confirmation for destructive actions

### Color Scheme
- **Primary**: Green theme (matching seller dashboard)
- **Secondary**: Blue for interactive elements
- **Error**: Red for error states and delete actions
- **Success**: Green for successful operations

## Best Practices

### For Sellers
1. **Use High-Quality Images**: Upload clear, professional images
2. **Follow Size Guidelines**: Use recommended dimensions for best display
3. **Optimize File Sizes**: Compress images before uploading
4. **Regular Updates**: Keep images current and relevant
5. **Consistent Branding**: Use consistent colors and style across images

### For Developers
1. **Error Handling**: Always handle upload failures gracefully
2. **Loading States**: Show loading indicators during operations
3. **Validation**: Validate files on both client and server
4. **Cleanup**: Ensure old files are properly deleted from S3
5. **Security**: Validate file types and sizes on the server

## Troubleshooting

### Common Issues
1. **Upload Fails**: Check file size and format
2. **Images Not Loading**: Verify S3 permissions and URL format
3. **Modal Not Opening**: Check for JavaScript errors
4. **Reorder Not Working**: Ensure carousel has multiple images

### Support
If you encounter issues with the image manager:
1. Check the browser console for error messages
2. Verify your internet connection
3. Try refreshing the page
4. Contact support if issues persist

## Future Enhancements

Potential improvements for the store image management:
- **Image Cropping**: Built-in image cropping and editing
- **Bulk Upload**: Upload multiple images at once
- **Image Optimization**: Automatic image compression
- **CDN Integration**: Faster image delivery
- **Analytics**: Track image performance and usage
- **Templates**: Pre-designed image templates for different purposes 