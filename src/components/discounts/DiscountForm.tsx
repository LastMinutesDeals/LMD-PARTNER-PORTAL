import { useState, useEffect } from 'react';
import { API_CONFIG, apiRequest } from '@/config/api';

interface Category {
  _id: string;
  name: string;
  slug: string;
}

interface Subcategory {
  _id: string;
  name: string;
  slug: string;
  category_id: {
    _id: string;
    name: string;
  };
}

interface DiscountFormProps {
  formData: {
    discount_id: string;
    code: string;
    description: string;
    type: 'percentage' | 'fixed_value';
    value: number;
    start_time: string;
    end_time: string;
    min_purchase_amount: number;
    buy_quantity: number;
    get_quantity: number;
    conditions: Array<{
      category_on: 'category' | 'subcategory';
      value: { category?: string; subcategory?: string };
    }>;
  };
  setFormData: (data: any) => void;
  isEdit?: boolean;
}

export default function DiscountForm({ formData, setFormData, isEdit = false }: DiscountFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await apiRequest<Category[]>(
        `/lmd/api/v1/retail/discounts/admin/discounts/categories`
      );

      if (response && (response.success || (response as any).status === 'success')) {
        const categoriesData = (response as any).data || response;
        setCategories(categoriesData);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchSubcategories = async (categoryId?: string) => {
    try {
      const queryParams = categoryId ? `?category_id=${categoryId}` : '';
      const response = await apiRequest<Subcategory[]>(
        `/lmd/api/v1/retail/discounts/admin/discounts/subcategories${queryParams}`
      );

      if (response && (response.success || (response as any).status === 'success')) {
        const subcategoriesData = (response as any).data || response;
        setSubcategories(subcategoriesData);
      }
    } catch (error) {
      console.error('Error fetching subcategories:', error);
    }
  };

  const handleConditionChange = (index: number, field: string, value: any) => {
    const newConditions = [...formData.conditions];
    
    if (field === 'category_on') {
      newConditions[index] = {
        ...newConditions[index],
        category_on: value as 'category' | 'subcategory',
        value: { category: '', subcategory: '' }
      };
      
      // Fetch subcategories if switching to subcategory
      if (value === 'subcategory') {
        fetchSubcategories();
      }
    } else if (field === 'category') {
      newConditions[index] = {
        ...newConditions[index],
        value: { ...newConditions[index].value, category: value }
      };
    } else if (field === 'subcategory') {
      newConditions[index] = {
        ...newConditions[index],
        value: { ...newConditions[index].value, subcategory: value }
      };
    }
    
    setFormData({ ...formData, conditions: newConditions });
  };

  const addCondition = () => {
    const newCondition = {
      category_on: 'category' as 'category' | 'subcategory',
      value: { category: '', subcategory: '' }
    };
    setFormData({
      ...formData,
      conditions: [...formData.conditions, newCondition]
    });
  };

  const removeCondition = (index: number) => {
    const newConditions = formData.conditions.filter((_, i) => i !== index);
    setFormData({ ...formData, conditions: newConditions });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Discount ID
          </label>
          <input
            type="text"
            value={formData.discount_id}
            onChange={(e) => setFormData({ ...formData, discount_id: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., DISC001"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Code
          </label>
          <input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., SAVE20"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
            placeholder="Discount description..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Type
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value as 'percentage' | 'fixed_value' })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="percentage">Percentage</option>
            <option value="fixed_value">Fixed Value</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Value
          </label>
          <input
            type="number"
            value={formData.value}
            onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder={formData.type === 'percentage' ? '20' : '50'}
            step="0.01"
            min="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <input
            type="datetime-local"
            value={formData.start_time}
            onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <input
            type="datetime-local"
            value={formData.end_time}
            onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Min Purchase Amount
          </label>
          <input
            type="number"
            value={formData.min_purchase_amount}
            onChange={(e) => setFormData({ ...formData, min_purchase_amount: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="0"
            step="0.01"
            min="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Buy Quantity
          </label>
          <input
            type="number"
            value={formData.buy_quantity}
            onChange={(e) => setFormData({ ...formData, buy_quantity: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="0"
            min="0"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Get Quantity
          </label>
          <input
            type="number"
            value={formData.get_quantity}
            onChange={(e) => setFormData({ ...formData, get_quantity: Number(e.target.value) })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="0"
            min="0"
          />
        </div>
      </div>

      {/* Discount Conditions Section */}
      <div className="md:col-span-2">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Discount Conditions</h3>
        <p className="text-sm text-gray-600 mb-4">
          Add conditions to restrict when this discount can be applied. Leave empty to apply to all products.
        </p>
        
        {formData.conditions.map((condition, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-4 mb-4">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-medium text-gray-700">Condition {index + 1}</h4>
              <button
                type="button"
                onClick={() => removeCondition(index)}
                className="text-red-600 hover:text-red-800 text-sm"
              >
                Remove
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Apply On
                </label>
                <select
                  value={condition.category_on}
                  onChange={(e) => handleConditionChange(index, 'category_on', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="category">Category</option>
                  <option value="subcategory">Subcategory</option>
                </select>
              </div>
              
              {condition.category_on === 'category' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={condition.value.category || ''}
                    onChange={(e) => handleConditionChange(index, 'category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loadingCategories}
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category.name}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subcategory
                  </label>
                  <select
                    value={condition.value.subcategory || ''}
                    onChange={(e) => handleConditionChange(index, 'subcategory', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a subcategory</option>
                    {subcategories.map((subcategory) => (
                      <option key={subcategory._id} value={subcategory.name}>
                        {subcategory.name} ({subcategory.category_id.name})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
        ))}
        
        <button
          type="button"
          onClick={addCondition}
          className="w-full px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-800 transition-colors"
        >
          + Add Condition
        </button>
      </div>
    </div>
  );
} 