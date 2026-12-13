# Logo Implementation - Admin & Seller Dashboards

## Overview

The logo implementation has been updated to provide different logo experiences for admin and seller dashboards:

- **Admin Dashboard**: Uses static LMD logo for consistent branding
- **Seller Dashboard**: Uses dynamic logo from vendor profile data for personalized branding

## Implementation Details

### Logo Files
- **Static Logo**: `lmdadmin/public/images/logo.png` (49KB PNG)
- **Dynamic Logo**: Fetched from vendor profile `images.logo` field
- **Source**: Copied from `App_dev/assets/logo/logo.png`

## Admin Dashboard (Static Logo)

### Logo Placement

#### 1. Mobile Sidebar Header
- **Location**: Top of mobile sidebar
- **Size**: 32px height (h-8)
- **Layout**: Logo + "Admin" text
- **Fallback**: Blue "LMD" badge if image fails to load

#### 2. Desktop Sidebar Header
- **Location**: Top of desktop sidebar
- **Size**: 32px height (h-8)
- **Layout**: Logo + "Admin" text
- **Fallback**: Blue "LMD" badge if image fails to load

#### 3. Mobile Top Bar
- **Location**: Left side of mobile top bar (hidden on desktop)
- **Size**: 24px height (h-6)
- **Layout**: Logo only
- **Fallback**: Small blue "LMD" badge if image fails to load

### Admin Logo Features
- **Static Branding**: Consistent LMD logo across all admin pages
- **Blue Theme**: Fallback badge uses blue (`bg-blue-600`) matching admin theme
- **Error Handling**: Graceful fallback to "LMD" badge if logo fails to load

## Seller Dashboard (Dynamic Logo)

### Logo Placement

#### 1. Mobile Sidebar Header
- **Location**: Top of mobile sidebar
- **Size**: 32px height (h-8)
- **Layout**: Vendor logo + store name
- **Fallback**: Green badge with store name initial

#### 2. Desktop Sidebar Header
- **Location**: Top of desktop sidebar
- **Size**: 32px height (h-8)
- **Layout**: Vendor logo + store name
- **Fallback**: Green badge with store name initial

#### 3. Mobile Top Bar
- **Location**: Left side of mobile top bar (hidden on desktop)
- **Size**: 24px height (h-6)
- **Layout**: Vendor logo only (no text)
- **Fallback**: Small green badge with store name initial

### Seller Logo Features
- **Dynamic Branding**: Logo fetched from vendor profile data
- **Personalized**: Shows each seller's own store logo
- **Green Theme**: Fallback badge uses green (`bg-green-600`) matching seller theme
- **Store Name**: Displays actual store name instead of generic "Seller"
- **API Integration**: Fetches logo from `/lmd/api/v1/retail/vendor/profile`

### Dynamic Logo Implementation

```jsx
// Logo component with fallback
const LogoComponent = ({ size = 'h-8', showText = true }) => {
  const logoUrl = vendorProfile?.images?.logo;
  
  return (
    <div className="flex items-center">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={`${vendorProfile?.store_name || 'Store'} Logo`}
          className={`${size} w-auto object-contain`}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling?.classList.remove('hidden');
          }}
        />
      ) : null}
      <div className={`${logoUrl ? 'hidden' : ''} ${size} w-auto bg-green-600 rounded-lg flex items-center justify-center text-white font-bold text-sm`}>
        {vendorProfile?.store_name?.charAt(0)?.toUpperCase() || 'S'}
      </div>
      {showText && (
        <span className="ml-2 text-lg font-semibold text-gray-900">
          {vendorProfile?.store_name || 'Seller'}
        </span>
      )}
    </div>
  );
};
```

## API Integration

### Vendor Profile Endpoint
```
GET /lmd/api/v1/retail/vendor/profile
Authorization: Bearer <token>
```

### Response Structure
```json
{
  "success": true,
  "data": {
    "vendor_id": "VEN123456",
    "store_name": "My Store",
    "images": {
      "logo": "https://s3.amazonaws.com/bucket/vendors/logo/store-logo.png",
      "banner": "https://s3.amazonaws.com/bucket/vendors/banner/store-banner.png",
      "carousel": [...],
      "gallery": [...]
    }
  }
}
```

## Error Handling

Both implementations include robust error handling:

```jsx
<img
  src={logoUrl || "/images/logo.png"}
  alt="Logo"
  className="h-8 w-auto object-contain"
  onError={(e) => {
    e.currentTarget.style.display = 'none';
    e.currentTarget.nextElementSibling?.classList.remove('hidden');
  }}
/>
<div className="hidden h-8 w-8 bg-[color]-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
  LMD
</div>
```

**Features:**
- **Graceful Degradation**: If logo fails to load, shows a styled badge
- **Consistent Branding**: Fallback maintains brand colors
- **Responsive Design**: Different sizes for different contexts
- **Accessibility**: Proper alt text for screen readers

## File Structure

```
lmdadmin/
├── public/
│   └── images/
│       └── logo.png              # Static LMD logo
├── src/
│   ├── components/
│   │   └── Layout.tsx            # Admin layout with static logo
│   └── app/
│       └── seller/
│           └── layout.tsx        # Seller layout with dynamic logo
└── docs/
    └── LOGO_IMPLEMENTATION.md    # This documentation
```

## Maintenance

### Updating Static Logo (Admin)
1. Replace `lmdadmin/public/images/logo.png` with new logo
2. Ensure new logo has similar dimensions and aspect ratio
3. Test on both mobile and desktop layouts
4. Verify fallback behavior still works

### Updating Dynamic Logo (Seller)
1. Sellers can update their logo through the Store Image Manager
2. Logo is stored in vendor profile `images.logo` field
3. Changes are reflected immediately in the seller dashboard
4. Fallback shows store name initial if no logo is set

### Logo Requirements
- **Format**: PNG (preferred) or SVG
- **Aspect Ratio**: Square or rectangular (1:1 to 3:1)
- **File Size**: Under 100KB for optimal loading
- **Resolution**: At least 64px height for crisp display
- **Background**: Transparent or white background preferred

## Best Practices

1. **Consistent Sizing**: Use consistent height classes across layouts
2. **Error Handling**: Always include fallback for failed image loads
3. **Accessibility**: Include descriptive alt text
4. **Performance**: Optimize image file size
5. **Responsive**: Test on different screen sizes
6. **Branding**: Maintain consistent brand colors in fallbacks

## Future Enhancements

Potential improvements for the logo implementation:

1. **SVG Support**: Convert to SVG for better scaling
2. **Dark Mode**: Add dark mode logo variants
3. **Animation**: Add subtle logo animations
4. **Loading States**: Add loading skeleton for dynamic logos
5. **CDN Integration**: Serve logos from CDN for better performance
6. **Multiple Formats**: Support WebP and AVIF formats
7. **Logo Variations**: Different logo styles for different contexts
8. **Caching**: Implement logo caching for better performance

## Troubleshooting

### Common Issues

1. **Static Logo Not Loading (Admin)**
   - Check file path: `/images/logo.png`
   - Verify file exists in `public/images/`
   - Check browser console for 404 errors

2. **Dynamic Logo Not Loading (Seller)**
   - Check vendor profile API response
   - Verify `images.logo` field exists
   - Check network connectivity
   - Verify authentication token

3. **Logo Too Large/Small**
   - Adjust height classes (h-6, h-8, h-10, etc.)
   - Check aspect ratio of source image
   - Use `object-contain` for proper scaling

4. **Fallback Not Working**
   - Verify error handler is properly attached
   - Check CSS classes for fallback element
   - Test with network throttling

### Debug Steps
1. Open browser developer tools
2. Check Network tab for logo requests
3. Verify image loads successfully
4. Test error handling by blocking image requests
5. Check responsive behavior at different screen sizes
6. For dynamic logos, check vendor profile API response 