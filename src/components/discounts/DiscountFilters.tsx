import { Search } from 'lucide-react';

interface DiscountFiltersProps {
  filters: {
    status: string;
    type: string;
    code: string;
    search: string;
    hasConditions: string;
  };
  onSearch: (value: string) => void;
  onFilterChange: (filterType: string, value: string) => void;
  onClearFilters: () => void;
}

export default function DiscountFilters({
  filters,
  onSearch,
  onFilterChange,
  onClearFilters
}: DiscountFiltersProps) {
  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6">
      <div className="flex flex-wrap gap-4 items-center">
        <div className="flex-1 min-w-64">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search discounts..."
              value={filters.search}
              onChange={(e) => onSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        <select
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="expired">Expired</option>
        </select>
        <select
          value={filters.type}
          onChange={(e) => onFilterChange('type', e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All Types</option>
          <option value="percentage">Percentage</option>
          <option value="fixed_value">Fixed Value</option>
        </select>
        <select
          value={filters.hasConditions}
          onChange={(e) => onFilterChange('hasConditions', e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All Conditions</option>
          <option value="with">With Conditions</option>
          <option value="without">Without Conditions</option>
        </select>
        <button
          onClick={onClearFilters}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
        >
          Clear
        </button>
      </div>
    </div>
  );
} 