import { 
  Edit, 
  Trash2, 
  Percent, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  Tag 
} from 'lucide-react';

interface Discount {
  _id: string;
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
  status: 'active' | 'inactive' | 'expired';
  usage_count: number;
  created_at: string;
  updated_at: string;
  conditions: Array<{
    category_on: 'category' | 'subcategory';
    value: {
      category?: string;
      subcategory?: string;
    };
  }>;
}

interface DiscountTableProps {
  discounts: Discount[];
  loading: boolean;
  onEdit: (discount: Discount) => void;
  onDelete: (discount: Discount) => void;
}

export default function DiscountTable({
  discounts,
  loading,
  onEdit,
  onDelete
}: DiscountTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4" />;
      case 'inactive':
        return <Clock className="w-4 h-4" />;
      case 'expired':
        return <XCircle className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getTypeIcon = (type: string) => {
    return type === 'percentage' ? <Percent className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const isExpired = (endTime: string) => {
    return new Date(endTime) < new Date();
  };

  const isActive = (startTime: string, endTime: string, status: string) => {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);
    return status === 'active' && now >= start && now <= end;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading discounts...</p>
        </div>
      </div>
    );
  }

  if (discounts.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-8 text-center">
          <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No discounts found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Code
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Value
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Usage
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Valid Period
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Conditions
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {discounts.map((discount) => (
              <tr key={discount._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {discount.code}
                    </div>
                    <div className="text-sm text-gray-500">
                      {discount.description}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(discount.type)}
                    <span className="text-sm text-gray-900 capitalize">
                      {discount.type.replace('_', ' ')}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {discount.type === 'percentage' ? `${discount.value}%` : `$${discount.value}`}
                  </div>
                  {discount.min_purchase_amount > 0 && (
                    <div className="text-xs text-gray-500">
                      Min: ${discount.min_purchase_amount}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(discount.status)}`}>
                    {getStatusIcon(discount.status)}
                    <span className="ml-1 capitalize">{discount.status}</span>
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {discount.usage_count}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    {formatDate(discount.start_time)} - {formatDate(discount.end_time)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {isExpired(discount.end_time) ? 'Expired' : 
                     isActive(discount.start_time, discount.end_time, discount.status) ? 'Active' : 'Inactive'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {discount.conditions && discount.conditions.length > 0 ? (
                    <div className="space-y-1">
                      {discount.conditions.map((condition, index) => (
                        <div key={index} className="text-xs">
                          <span className="text-gray-500">
                            {condition.category_on === 'category' ? 'Category:' : 'Subcategory:'}
                          </span>
                          <span className="text-gray-900 ml-1">
                            {condition.category_on === 'category' 
                              ? condition.value.category 
                              : condition.value.subcategory}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">No restrictions</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onEdit(discount)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(discount)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
} 