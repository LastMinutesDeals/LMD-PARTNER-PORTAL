# RBAC (Role-Based Access Control) Implementation Guide

## Overview

Your admin panel already has a solid RBAC foundation. This guide shows you how to implement permission-based access controls in your components.

## Current System Architecture

### 1. **Permissions System** (`config/permissions.ts`)
- ✅ All permissions defined
- ✅ Role-based permission mappings (ADMIN, SELLER)
- ✅ Helper functions: `hasPermission()`, `canAccess()`

### 2. **Auth Context** (`contexts/AuthContext.tsx`)
- ✅ Provides `hasPermission()`, `hasRole()`, `canAccess()` hooks
- ✅ User permissions loaded from role

### 3. **Protected Routes** (`components/ProtectedRoute.tsx`)
- ✅ Route-level protection
- ✅ Permission-based route guards

---

## Implementation Patterns

### Pattern 1: Component-Level Permission Checks

Use the `useAuth()` hook to check permissions and conditionally render UI elements.

```tsx
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';

export default function ProductEditPage() {
  const { hasPermission, canAccess } = useAuth();

  return (
    <div>
      {/* Show edit button only if user has edit permission */}
      {hasPermission(PERMISSIONS.PRODUCTS_EDIT) && (
        <button onClick={handleEdit}>Edit Product</button>
      )}

      {/* Show delete button only if user has delete permission */}
      {hasPermission(PERMISSIONS.PRODUCTS_DELETE) && (
        <button onClick={handleDelete}>Delete Product</button>
      )}

      {/* Show approve button only if user has approve permission */}
      {hasPermission(PERMISSIONS.PRODUCTS_APPROVE) && (
        <button onClick={handleApprove}>Approve Product</button>
      )}

      {/* Using canAccess for resource:action pattern */}
      {canAccess('products', 'delete') && (
        <button onClick={handleDelete}>Delete</button>
      )}
    </div>
  );
}
```

### Pattern 2: Conditional Rendering with Fallback

Show alternative UI when user lacks permission.

```tsx
import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';

export default function ProductActions() {
  const { hasPermission } = useAuth();

  if (!hasPermission(PERMISSIONS.PRODUCTS_EDIT)) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
        <p className="text-yellow-800">
          You don't have permission to edit products.
        </p>
      </div>
    );
  }

  return (
    <div>
      <button onClick={handleEdit}>Edit</button>
      <button onClick={handleSave}>Save</button>
    </div>
  );
}
```

### Pattern 3: Disable Controls Instead of Hiding

Sometimes it's better UX to show controls but disable them.

```tsx
import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';

export default function ProductForm() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission(PERMISSIONS.PRODUCTS_EDIT);
  const canDelete = hasPermission(PERMISSIONS.PRODUCTS_DELETE);

  return (
    <form>
      <input 
        type="text" 
        disabled={!canEdit}
        placeholder="Product Name"
      />
      
      <button 
        type="submit" 
        disabled={!canEdit}
      >
        Save Product
      </button>

      <button 
        type="button"
        onClick={handleDelete}
        disabled={!canDelete}
        className={!canDelete ? 'opacity-50 cursor-not-allowed' : ''}
      >
        Delete Product
      </button>
    </form>
  );
}
```

### Pattern 4: Permission-Based Button Groups

Hide entire sections based on permissions.

```tsx
import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';

export default function ProductToolbar() {
  const { hasPermission } = useAuth();

  return (
    <div className="flex gap-2">
      {/* Always visible */}
      <button onClick={handleView}>View</button>

      {/* Edit section - only if user can edit */}
      {hasPermission(PERMISSIONS.PRODUCTS_EDIT) && (
        <>
          <button onClick={handleEdit}>Edit</button>
          <button onClick={handleDuplicate}>Duplicate</button>
        </>
      )}

      {/* Admin section - only if user can approve */}
      {hasPermission(PERMISSIONS.PRODUCTS_APPROVE) && (
        <>
          <button onClick={handleApprove}>Approve</button>
          <button onClick={handleReject}>Reject</button>
        </>
      )}

      {/* Delete section - only if user can delete */}
      {hasPermission(PERMISSIONS.PRODUCTS_DELETE) && (
        <button onClick={handleDelete} className="text-red-600">
          Delete
        </button>
      )}
    </div>
  );
}
```

### Pattern 5: Permission Wrapper Component

Create reusable wrapper components for cleaner code.

```tsx
// components/PermissionWrapper.tsx
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { ReactNode } from 'react';

interface PermissionWrapperProps {
  permission: string;
  fallback?: ReactNode;
  children: ReactNode;
  mode?: 'hide' | 'disable';
}

export function PermissionWrapper({ 
  permission, 
  fallback, 
  children,
  mode = 'hide'
}: PermissionWrapperProps) {
  const { hasPermission } = useAuth();
  const hasAccess = hasPermission(permission);

  if (!hasAccess) {
    return fallback ? <>{fallback}</> : null;
  }

  if (mode === 'disable') {
    return (
      <div className="opacity-50 pointer-events-none">
        {children}
      </div>
    );
  }

  return <>{children}</>;
}

// Usage:
import { PermissionWrapper } from '@/components/PermissionWrapper';
import { PERMISSIONS } from '@/config/permissions';

<PermissionWrapper permission={PERMISSIONS.PRODUCTS_EDIT}>
  <button onClick={handleEdit}>Edit</button>
</PermissionWrapper>

<PermissionWrapper 
  permission={PERMISSIONS.PRODUCTS_DELETE}
  mode="disable"
  fallback={<p>You need delete permission</p>}
>
  <button onClick={handleDelete}>Delete</button>
</PermissionWrapper>
```

### Pattern 6: Multiple Permissions (AND/OR Logic)

```tsx
import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';

export default function AdvancedActions() {
  const { hasPermission } = useAuth();

  // AND logic - user needs BOTH permissions
  const canEditAndApprove = 
    hasPermission(PERMISSIONS.PRODUCTS_EDIT) && 
    hasPermission(PERMISSIONS.PRODUCTS_APPROVE);

  // OR logic - user needs AT LEAST ONE permission
  const canViewOrEdit = 
    hasPermission(PERMISSIONS.PRODUCTS_VIEW) || 
    hasPermission(PERMISSIONS.PRODUCTS_EDIT);

  return (
    <div>
      {canEditAndApprove && (
        <button onClick={handleEditAndApprove}>
          Edit & Approve
        </button>
      )}

      {canViewOrEdit && (
        <button onClick={handleViewOrEdit}>
          View or Edit
        </button>
      )}
    </div>
  );
}
```

### Pattern 7: Role-Based Rendering

Sometimes you need role-based checks instead of permissions.

```tsx
import { useAuth } from '@/contexts/AuthContext';

export default function AdminOnlySection() {
  const { isAdmin, isSeller, hasRole } = useAuth();

  return (
    <div>
      {/* Method 1: Using isAdmin/isSeller */}
      {isAdmin && (
        <div>Admin-only content</div>
      )}

      {/* Method 2: Using hasRole */}
      {hasRole('ADMIN') && (
        <div>Admin-only content</div>
      )}

      {/* Method 3: Multiple roles */}
      {(isAdmin || isSeller) && (
        <div>Admin or Seller content</div>
      )}
    </div>
  );
}
```

### Pattern 8: Table Actions with Permissions

Control table row actions based on permissions.

```tsx
import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';

export default function ProductsTable() {
  const { hasPermission } = useAuth();
  const canEdit = hasPermission(PERMISSIONS.PRODUCTS_EDIT);
  const canDelete = hasPermission(PERMISSIONS.PRODUCTS_DELETE);
  const canApprove = hasPermission(PERMISSIONS.PRODUCTS_APPROVE);

  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {products.map(product => (
          <tr key={product._id}>
            <td>{product.name}</td>
            <td>{product.status}</td>
            <td>
              <div className="flex gap-2">
                {/* View - always available */}
                <button onClick={() => viewProduct(product._id)}>
                  View
                </button>

                {/* Edit - conditional */}
                {canEdit && (
                  <button onClick={() => editProduct(product._id)}>
                    Edit
                  </button>
                )}

                {/* Approve - only for pending products */}
                {canApprove && product.status === 'pending' && (
                  <button onClick={() => approveProduct(product._id)}>
                    Approve
                  </button>
                )}

                {/* Delete - conditional */}
                {canDelete && (
                  <button 
                    onClick={() => deleteProduct(product._id)}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### Pattern 9: Form Field Permissions

Control form fields based on permissions.

```tsx
import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';

export default function ProductForm() {
  const { hasPermission } = useAuth();
  const canEditPrice = hasPermission(PERMISSIONS.PRODUCTS_EDIT);
  const canEditStatus = hasPermission(PERMISSIONS.PRODUCTS_APPROVE);

  return (
    <form>
      {/* Always editable */}
      <input name="name" placeholder="Product Name" />

      {/* Conditionally editable */}
      <input 
        name="price" 
        type="number"
        disabled={!canEditPrice}
        placeholder="Price"
      />

      {/* Status - only admins can change */}
      {canEditStatus ? (
        <select name="status">
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
        </select>
      ) : (
        <input 
          name="status" 
          value={formData.status} 
          readOnly 
        />
      )}
    </form>
  );
}
```

### Pattern 10: Navigation Menu Permissions

Hide menu items based on permissions.

```tsx
import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';
import Link from 'next/link';

export default function Sidebar() {
  const { hasPermission } = useAuth();

  return (
    <nav>
      <Link href="/dashboard">Dashboard</Link>

      {hasPermission(PERMISSIONS.PRODUCTS_VIEW) && (
        <Link href="/products">Products</Link>
      )}

      {hasPermission(PERMISSIONS.ORDERS_VIEW) && (
        <Link href="/orders">Orders</Link>
      )}

      {hasPermission(PERMISSIONS.VENDORS_VIEW) && (
        <Link href="/vendors">Vendors</Link>
      )}

      {hasPermission(PERMISSIONS.ANALYTICS_VIEW) && (
        <Link href="/analytics">Analytics</Link>
      )}

      {hasPermission(PERMISSIONS.PAYOUTS_VIEW) && (
        <Link href="/payouts">Payouts</Link>
      )}
    </nav>
  );
}
```

---

## Complete Example: Product Edit Page

Here's a complete example showing all patterns:

```tsx
'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { PERMISSIONS } from '@/config/permissions';
import { ProtectedRoute } from '@/components/ProtectedRoute';

export default function ProductEditPage() {
  const { hasPermission, canAccess } = useAuth();
  const [product, setProduct] = useState(null);

  // Permission checks
  const canEdit = hasPermission(PERMISSIONS.PRODUCTS_EDIT);
  const canDelete = hasPermission(PERMISSIONS.PRODUCTS_DELETE);
  const canApprove = hasPermission(PERMISSIONS.PRODUCTS_APPROVE);
  const canView = hasPermission(PERMISSIONS.PRODUCTS_VIEW);

  // Early return if no view permission
  if (!canView) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600">You don't have permission to view products.</p>
      </div>
    );
  }

  const handleSave = async () => {
    if (!canEdit) {
      alert('You do not have permission to edit products');
      return;
    }
    // Save logic
  };

  const handleDelete = async () => {
    if (!canDelete) {
      alert('You do not have permission to delete products');
      return;
    }
    // Delete logic
  };

  return (
    <ProtectedRoute 
      requiredPermissions={[PERMISSIONS.PRODUCTS_VIEW]}
    >
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1>Edit Product</h1>
          
          <div className="flex gap-2">
            {/* Save button - only if can edit */}
            {canEdit ? (
              <button 
                onClick={handleSave}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Save Changes
              </button>
            ) : (
              <button 
                disabled
                className="bg-gray-400 text-white px-4 py-2 rounded cursor-not-allowed"
              >
                Save Changes (No Permission)
              </button>
            )}

            {/* Approve button - only if can approve */}
            {canApprove && product?.status === 'pending' && (
              <button 
                onClick={handleApprove}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                Approve Product
              </button>
            )}

            {/* Delete button - only if can delete */}
            {canDelete && (
              <button 
                onClick={handleDelete}
                className="bg-red-600 text-white px-4 py-2 rounded"
              >
                Delete Product
              </button>
            )}
          </div>
        </div>

        {/* Form fields */}
        <form>
          <div className="mb-4">
            <label>Product Name</label>
            <input 
              type="text"
              disabled={!canEdit}
              value={product?.name}
              onChange={(e) => setProduct({...product, name: e.target.value})}
            />
          </div>

          <div className="mb-4">
            <label>Price</label>
            <input 
              type="number"
              disabled={!canEdit}
              value={product?.price}
              onChange={(e) => setProduct({...product, price: e.target.value})}
            />
          </div>

          {/* Status field - only editable by admins */}
          <div className="mb-4">
            <label>Status</label>
            {canApprove ? (
              <select 
                value={product?.status}
                onChange={(e) => setProduct({...product, status: e.target.value})}
              >
                <option value="draft">Draft</option>
                <option value="pending">Pending</option>
                <option value="active">Active</option>
              </select>
            ) : (
              <input 
                type="text"
                value={product?.status}
                readOnly
                className="bg-gray-100"
              />
            )}
          </div>
        </form>
      </div>
    </ProtectedRoute>
  );
}
```

---

## Best Practices

### ✅ DO:

1. **Check permissions at component level** - Don't rely only on route protection
2. **Provide user feedback** - Show why actions are disabled
3. **Use consistent patterns** - Stick to one pattern per component
4. **Check permissions before API calls** - Validate on both frontend and backend
5. **Use PermissionWrapper for reusability** - Create wrapper components

### ❌ DON'T:

1. **Don't hide critical UI** - Use disabled states when appropriate
2. **Don't trust frontend only** - Always validate on backend
3. **Don't hardcode role checks** - Use permission checks instead
4. **Don't forget error handling** - Handle permission errors gracefully

---

## Quick Reference

### Available Hooks

```tsx
const {
  hasPermission,    // Check single permission
  hasRole,          // Check user role
  canAccess,        // Check resource:action
  isAdmin,          // Boolean: is user admin?
  isSeller,         // Boolean: is user seller?
  user,             // Current user object
  isAuthenticated,  // Boolean: is user logged in?
} = useAuth();
```

### Common Permission Checks

```tsx
// Products
hasPermission(PERMISSIONS.PRODUCTS_VIEW)
hasPermission(PERMISSIONS.PRODUCTS_CREATE)
hasPermission(PERMISSIONS.PRODUCTS_EDIT)
hasPermission(PERMISSIONS.PRODUCTS_DELETE)
hasPermission(PERMISSIONS.PRODUCTS_APPROVE)

// Orders
hasPermission(PERMISSIONS.ORDERS_VIEW)
hasPermission(PERMISSIONS.ORDERS_UPDATE)
hasPermission(PERMISSIONS.ORDERS_CANCEL)
hasPermission(PERMISSIONS.ORDERS_REFUND)

// Using canAccess
canAccess('products', 'edit')
canAccess('orders', 'view')
```

---

## Implementation Checklist

For each component that needs permission control:

- [ ] Import `useAuth` hook
- [ ] Import `PERMISSIONS` from config
- [ ] Check permissions at component level
- [ ] Conditionally render UI elements
- [ ] Handle disabled states appropriately
- [ ] Provide user feedback for missing permissions
- [ ] Test with different user roles
- [ ] Validate permissions before API calls

---

## Next Steps

1. **Identify components** that need permission controls
2. **Choose pattern** that fits your use case
3. **Implement gradually** - Start with critical actions
4. **Test thoroughly** - Test with ADMIN and SELLER roles
5. **Document permissions** - Keep permission list updated
