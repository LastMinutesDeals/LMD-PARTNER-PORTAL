'use client';

import { Package, AlertTriangle, Lock } from 'lucide-react';

interface VariantStockProps {
  formData: {
    stock: {
      quantity: number;
      low_stock_threshold: number;
      reserved_quantity: number;
    };
  };
  updateFormData: (field: any, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
}

export default function VariantStock({ formData, updateFormData, updateNestedField }: VariantStockProps) {
  const availableQuantity = formData.stock.quantity - formData.stock.reserved_quantity;
  const isLowStock = formData.stock.quantity <= formData.stock.low_stock_threshold;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Package className="h-5 w-5 text-orange-600" />
        <h2 className="text-lg font-semibold text-gray-900">Stock Management</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Stock Quantity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Stock Quantity *
          </label>
          <input
            type="number"
            min="0"
            value={formData.stock.quantity || ''}
            onChange={(e) => updateNestedField('stock', 'quantity', parseInt(e.target.value) || 0)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
          <p className="text-sm text-gray-500 mt-1">
            Total available stock
          </p>
        </div>

        {/* Low Stock Threshold */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Low Stock Threshold
          </label>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              min="0"
              value={formData.stock.low_stock_threshold || ''}
              onChange={(e) => updateNestedField('stock', 'low_stock_threshold', parseInt(e.target.value) || 0)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="10"
            />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Alert when stock falls below this
          </p>
        </div>

        {/* Reserved Quantity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reserved Quantity
          </label>
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              min="0"
              value={formData.stock.reserved_quantity || ''}
              onChange={(e) => updateNestedField('stock', 'reserved_quantity', parseInt(e.target.value) || 0)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="0"
            />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Stock reserved for pending orders
          </p>
        </div>
      </div>

      {/* Stock Status Display */}
      <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Total Stock</p>
            <p className="text-lg font-bold text-gray-900">{formData.stock.quantity}</p>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Available Stock</p>
            <p className={`text-lg font-bold ${availableQuantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {availableQuantity}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600">Stock Status</p>
            <p className={`text-sm font-medium ${
              formData.stock.quantity === 0 
                ? 'text-red-600' 
                : isLowStock 
                  ? 'text-orange-600' 
                  : 'text-green-600'
            }`}>
              {formData.stock.quantity === 0 
                ? 'Out of Stock' 
                : isLowStock 
                  ? 'Low Stock' 
                  : 'In Stock'
              }
            </p>
          </div>
        </div>
      </div>

      {/* Stock Alerts */}
      {isLowStock && formData.stock.quantity > 0 && (
        <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-600" />
            <span className="text-sm text-orange-800">
              Low stock alert: Only {formData.stock.quantity} items remaining
            </span>
          </div>
        </div>
      )}

      {formData.stock.quantity === 0 && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span className="text-sm text-red-800">
              Out of stock: No items available
            </span>
          </div>
        </div>
      )}
    </div>
  );
} 