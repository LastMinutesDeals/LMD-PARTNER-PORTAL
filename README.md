<!-- # LMD Admin Dashboard

A comprehensive admin dashboard for managing the Last Minute Deal retail platform. Built with Next.js 15, TypeScript, and Tailwind CSS.

## Features

### 🏠 Dashboard
- Overview statistics (products, vendors, customers, revenue)
- Quick action cards for common tasks
- Recent activity feed

### 🏷️ Categories Management
- Create, edit, and delete product categories
- Upload category images
- Manage category status (active/inactive)
- Search and filter categories

### 📂 Subcategories Management
- Create subcategories under main categories
- Manage subcategory relationships
- Upload subcategory images
- Status management

### 🛍️ Products Management
- View all products across vendors
- Edit product details and status
- Manage product flags (featured, best seller, new arrival)
- Product search and filtering
- Category and vendor associations

### 🏪 Vendor Stores Management
- View all vendor stores
- Manage vendor status and verification
- Edit vendor information
- View vendor ratings and performance
- Vendor search and filtering

### 👥 Customers Management
- View customer accounts
- Manage customer status
- Track customer activity
- Email verification status

### 📊 Analytics
- Key performance metrics
- Monthly trends for products and revenue
- Visual charts and graphs
- Recent activity timeline

### ⚙️ Settings
- General platform settings
- Business configuration
- Commission rates
- Registration and verification settings
- Maintenance mode controls

### 🔐 Authentication System
- **Customer Login**: Uses the common authentication system from `/common`
- **Multiple Login Methods**: Email, Phone, or Username
- **OAuth Support**: Google and Facebook login integration
- **JWT Token Management**: Automatic token handling and storage
- **Protected Routes**: Role-based access control
- **Session Management**: Persistent login state

### 🖼️ Image Upload System
- **Presigned URL Upload**: Direct S3 upload for better performance
- **Image Validation**: File type and size validation
- **Preview Functionality**: Real-time image preview
- **Error Handling**: Comprehensive error management

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Emoji icons (no external dependencies)
- **State Management**: React hooks
- **HTTP Client**: Fetch API

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Navigate to the admin directory:
```bash
cd admin/lmdadmin
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
npm start
```

## API Integration

The admin dashboard is designed to work with your existing retail API endpoints. The following endpoints are expected:

### Categories
- `GET /api/retail/categories` - List categories
- `POST /api/retail/categories` - Create category
- `PUT /api/retail/categories/:id` - Update category
- `DELETE /api/retail/categories/:id` - Delete category

### Subcategories
- `GET /api/retail/categories/:categoryId/subcategories` - List subcategories
- `POST /api/retail/categories/:categoryId/subcategories` - Create subcategory
- `PUT /api/retail/categories/:categoryId/subcategories/:id` - Update subcategory
- `DELETE /api/retail/categories/:categoryId/subcategories/:id` - Delete subcategory

### Products
- `GET /api/retail/products` - List products
- `POST /api/retail/products` - Create product
- `PUT /api/retail/products/:id` - Update product
- `DELETE /api/retail/products/:id` - Delete product
- `PATCH /api/retail/products/:id/status` - Update product status

### Vendors
- `GET /api/retail/vendor/public` - List vendors
- `POST /api/retail/vendor` - Create vendor
- `PUT /api/retail/vendor/:id` - Update vendor
- `DELETE /api/retail/vendor/:id` - Delete vendor
- `PATCH /api/retail/vendor/:id/status` - Update vendor status

### Customers
- `GET /api/customers` - List customers
- `PATCH /api/customers/:id/status` - Update customer status

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Dashboard home
│   ├── categories/
│   │   └── page.tsx          # Categories management
│   ├── subcategories/
│   │   └── page.tsx          # Subcategories management
│   ├── products/
│   │   └── page.tsx          # Products management
│   ├── vendors/
│   │   └── page.tsx          # Vendors management
│   ├── customers/
│   │   └── page.tsx          # Customers management
│   ├── analytics/
│   │   └── page.tsx          # Analytics dashboard
│   ├── settings/
│   │   └── page.tsx          # Settings page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
└── components/
    └── Layout.tsx            # Shared layout component
```

## Features in Detail

### Responsive Design
- Mobile-first approach
- Responsive tables and forms
- Collapsible sidebar for mobile devices

### Real-time Updates
- Automatic data refresh after operations
- Loading states for better UX
- Error handling with user feedback

### Form Validation
- Client-side validation
- Required field indicators
- Error messages

### Search and Filtering
- Text search across entities
- Status filtering
- Category-based filtering

### Status Management
- Quick status toggles
- Bulk status updates
- Visual status indicators

## Customization

### Styling
The dashboard uses Tailwind CSS for styling. You can customize the theme by modifying the `tailwind.config.js` file.

### Adding New Pages
1. Create a new directory in `src/app/`
2. Add a `page.tsx` file
3. Update the navigation in the main layout
4. Add any required API endpoints

### API Configuration
Update the API base URL and endpoints in each page component to match your backend configuration.

## Security Considerations

- Implement authentication middleware
- Add role-based access control
- Validate all API requests
- Sanitize user inputs
- Use HTTPS in production

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the Last Minute Deal platform.

## Authentication Flow

### 1. Login Process
```typescript
// User enters credentials (email/phone/username + password)
// System validates against /lmd/api/v1/auth/customer/login
// JWT token is generated and stored in localStorage
// User is redirected to dashboard
```

### 2. Protected Routes
```typescript
// All admin pages are wrapped with ProtectedRoute component
// Checks for valid JWT token on every request
// Redirects to login if not authenticated
// Supports role-based access control
```

### 3. API Requests
```typescript
// All API requests automatically include Authorization header
// Token is retrieved from localStorage via getDefaultHeaders()
// Failed requests trigger logout and redirect to login
```

## API Endpoints

### Authentication
- `POST /lmd/api/v1/auth/customer/login` - Customer login
- `POST /lmd/api/v1/auth/customer/logout` - Customer logout
- `GET /lmd/api/v1/auth/customer/sign-in-google` - Google OAuth
- `GET /lmd/api/v1/auth/customer/sign-in-facebook` - Facebook OAuth

### Retail Management
- `GET /lmd/api/v1/retail/categories` - List categories
- `POST /lmd/api/v1/retail/categories` - Create category
- `PUT /lmd/api/v1/retail/categories/:id` - Update category
- `DELETE /lmd/api/v1/retail/categories/:id` - Delete category
- `POST /lmd/api/v1/retail/categories/upload-url` - Get presigned URL

## Setup Instructions

### 1. Environment Variables
Create a `.env.local` file in the admin directory:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
NEXT_PUBLIC_S3_BUCKET=your-s3-bucket-name
NEXT_PUBLIC_S3_REGION=us-east-1
```

### 2. Install Dependencies
```bash
cd admin/lmdadmin
npm install
```

### 3. Start Development Server
```bash
npm run dev
```

### 4. Access the Dashboard
- Open http://localhost:3000
- You'll be redirected to the login page
- Use customer credentials to log in

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── login/             # Login page
│   ├── dashboard/         # Main dashboard
│   ├── categories/        # Category management
│   ├── subcategories/     # Subcategory management
│   ├── products/          # Product management
│   ├── vendors/           # Vendor management
│   ├── customers/         # Customer management
│   ├── analytics/         # Analytics dashboard
│   ├── settings/          # Settings page
│   └── unauthorized/      # Access denied page
├── components/            # Reusable components
│   ├── Layout.tsx         # Main layout with sidebar
│   ├── ProtectedRoute.tsx # Authentication wrapper
│   └── ImageUpload.tsx    # Image upload component
├── contexts/              # React contexts
│   └── AuthContext.tsx    # Authentication context
└── config/                # Configuration files
    └── api.ts             # API configuration
```

## Authentication Components

### AuthContext
Manages authentication state throughout the application:
- User data and token storage
- Login/logout functions
- Authentication status checking

### ProtectedRoute
Wraps pages that require authentication:
- Checks for valid JWT token
- Redirects to login if not authenticated
- Supports role-based access control

### Login Page
Provides multiple authentication methods:
- Email/Phone/Username login
- Google OAuth integration
- Facebook OAuth integration
- Form validation and error handling

## Security Features

### Token Management
- JWT tokens stored in localStorage
- Automatic token inclusion in API requests
- Token validation on route changes
- Secure logout with token cleanup

### Route Protection
- All admin routes require authentication
- Automatic redirect to login for unauthenticated users
- Role-based access control support
- Unauthorized access handling

### API Security
- All requests include Authorization header
- Token validation on backend
- Secure cookie handling for OAuth
- CSRF protection

## Usage Examples

### Creating a Protected Page
```typescript
import ProtectedRoute from '../../components/ProtectedRoute';
import Layout from '../../components/Layout';

export default function MyPage() {
  return (
    <ProtectedRoute>
      <Layout>
        {/* Your page content */}
      </Layout>
    </ProtectedRoute>
  );
}
```

### Using Authentication Context
```typescript
import { useAuth } from '../../contexts/AuthContext';

export default function MyComponent() {
  const { user, logout, isAuthenticated } = useAuth();
  
  return (
    <div>
      <p>Welcome, {user?.firstName}!</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Making Authenticated API Requests
```typescript
import { apiRequest, getDefaultHeaders } from '../../config/api';

// Automatic token inclusion
const response = await apiRequest('/api/endpoint');

// Manual request with headers
const response = await fetch(url, {
  headers: getDefaultHeaders(),
  // ... other options
});
```

## Troubleshooting

### Common Issues

1. **Login Not Working**
   - Check if backend server is running
   - Verify API endpoints in config/api.ts
   - Check browser console for errors

2. **Token Expired**
   - User will be automatically redirected to login
   - Check token expiration time in backend

3. **OAuth Not Working**
   - Verify OAuth credentials in backend .env
   - Check redirect URLs configuration

4. **Image Upload Failing**
   - Verify S3 bucket configuration
   - Check presigned URL endpoint
   - Validate file size and type restrictions

## Contributing

1. Follow the existing code structure
2. Use TypeScript for all new components
3. Include proper error handling
4. Test authentication flows thoroughly
5. Update documentation for new features

## License

This project is part of the Last Minute Deal platform. -->
