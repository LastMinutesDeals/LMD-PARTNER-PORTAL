'use client';

import { useAuth } from '../contexts/AuthContext';
import { getRedirectPath } from '../config/routes';
import { PERMISSIONS } from '../config/permissions';

export default function DebugAuth() {
  const { user, isAuthenticated, loading, hasRole, isAdmin, isSeller, hasPermission } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-4 bg-gray-100 rounded-lg m-4">
      <h3 className="font-bold mb-2">Auth Debug Info</h3>
      <div className="text-sm space-y-1">
        <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
        {user && (
          <>
            <div>User: {user.firstName} {user.lastName}</div>
            <div>Email: {user.email}</div>
            <div>Role: {user.role}</div>
            <div>Is Admin: {isAdmin ? 'Yes' : 'No'}</div>
            <div>Is Seller: {isSeller ? 'Yes' : 'No'}</div>
            <div>Redirect Path: {getRedirectPath(user.role)}</div>
            <div>Permissions: {user.permissions?.length || 0}</div>
            
            {/* Discount Permission Debug */}
            <div className="mt-4 pt-4 border-t border-gray-300">
              <h4 className="font-semibold mb-2">Discount Permissions:</h4>
              <div>discounts:view: {hasPermission(PERMISSIONS.DISCOUNTS_VIEW) ? '✅' : '❌'}</div>
              <div>discounts:create: {hasPermission(PERMISSIONS.DISCOUNTS_CREATE) ? '✅' : '❌'}</div>
              <div>discounts:edit: {hasPermission(PERMISSIONS.DISCOUNTS_EDIT) ? '✅' : '❌'}</div>
              <div>discounts:delete: {hasPermission(PERMISSIONS.DISCOUNTS_DELETE) ? '✅' : '❌'}</div>
              <div>discounts:approve: {hasPermission(PERMISSIONS.DISCOUNTS_APPROVE) ? '✅' : '❌'}</div>
              <div>discounts:process: {hasPermission(PERMISSIONS.DISCOUNTS_PROCESS) ? '✅' : '❌'}</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
} 