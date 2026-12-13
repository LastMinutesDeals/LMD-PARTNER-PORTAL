'use client';

import { Utensils, Clock, Users, MapPin } from 'lucide-react';

interface BuffetTicketVariantFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
}

export default function BuffetTicketVariantFields({ typeSpecific, updateTypeSpecific }: BuffetTicketVariantFieldsProps) {
  const handleFieldChange = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      buffet: {
        ...typeSpecific.buffet,
        [field]: value
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Utensils className="h-5 w-5 text-orange-600" />
        <h2 className="text-lg font-semibold text-gray-900">Buffet Ticket Specific Fields</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Time Slot Start */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Time *
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <input
              type="time"
              value={typeSpecific?.buffet?.time_slot?.start || ''}
              onChange={(e) => handleFieldChange('time_slot', {
                ...typeSpecific?.buffet?.time_slot,
                start: e.target.value
              })}
              required
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Time Slot End */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Time *
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <input
              type="time"
              value={typeSpecific?.buffet?.time_slot?.end || ''}
              onChange={(e) => handleFieldChange('time_slot', {
                ...typeSpecific?.buffet?.time_slot,
                end: e.target.value
              })}
              required
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Table Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Table Number
          </label>
          <input
            type="text"
            value={typeSpecific?.buffet?.table_number || ''}
            onChange={(e) => handleFieldChange('table_number', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Table 5, VIP Table 1"
          />
        </div>

        {/* Seating Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seating Type
          </label>
          <select
            value={typeSpecific?.buffet?.seating_type || ''}
            onChange={(e) => handleFieldChange('seating_type', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select seating type</option>
            <option value="standard">Standard</option>
            <option value="premium">Premium</option>
            <option value="vip">VIP</option>
          </select>
        </div>

        {/* Restaurant Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Restaurant Name
          </label>
          <input
            type="text"
            value={typeSpecific?.buffet?.restaurant_name || ''}
            onChange={(e) => handleFieldChange('restaurant_name', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter restaurant name"
          />
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location
          </label>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={typeSpecific?.buffet?.location || ''}
              onChange={(e) => handleFieldChange('location', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Downtown, Mall Food Court"
            />
          </div>
        </div>

        {/* Cuisine Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cuisine Type
          </label>
          <input
            type="text"
            value={typeSpecific?.buffet?.cuisine_type || ''}
            onChange={(e) => handleFieldChange('cuisine_type', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Indian, Chinese, Continental"
          />
        </div>

        {/* Max Guests */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Max Guests per Table
          </label>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              min="1"
              value={typeSpecific?.buffet?.max_guests || ''}
              onChange={(e) => handleFieldChange('max_guests', e.target.value ? parseInt(e.target.value) : undefined)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="4"
            />
          </div>
        </div>
      </div>

      {/* Buffet Features */}
      <div className="mt-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Buffet Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.buffet?.has_live_cooking || false}
              onChange={(e) => handleFieldChange('has_live_cooking', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Live Cooking Station</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.buffet?.has_dessert_corner || false}
              onChange={(e) => handleFieldChange('has_dessert_corner', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Dessert Corner</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.buffet?.has_beverages || false}
              onChange={(e) => handleFieldChange('has_beverages', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Beverages Included</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.buffet?.is_all_you_can_eat || false}
              onChange={(e) => handleFieldChange('is_all_you_can_eat', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">All You Can Eat</span>
          </label>
        </div>
      </div>

      <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
        <p className="text-sm text-orange-800">
          <strong>Note:</strong> These fields help customers understand the specific buffet details and dining arrangements.
        </p>
      </div>
    </div>
  );
} 