'use client';

import { Building, Bed, Users, MapPin, Wifi, Coffee, Tv, Wind, Calendar, IndianRupee } from 'lucide-react';
import HotelAvailabilityCalendar from '../../../products/add/components/HotelAvailabilityCalendar';

interface AvailabilityEntry {
  date: string;
  price_per_night: number;
  available_rooms: number;
  is_available: boolean;
}

interface HotelBookingVariantFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
  description?: string;
  updateDescription?: (description: string) => void;
}

export default function HotelBookingVariantFields({ typeSpecific, updateTypeSpecific, description, updateDescription }: HotelBookingVariantFieldsProps) {
  const handleFieldChange = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      hotel: {
        ...typeSpecific.hotel,
        [field]: value
      }
    });
  };

  const handleAvailabilityChange = (availability: AvailabilityEntry[]) => {
    handleFieldChange('availability_calendar', availability);
  };

  const handleDayPricingChange = (dayKey: string, priceField: 'base_price' | 'sale_price', value: string) => {
    const numValue = value ? parseFloat(value) : undefined;
    updateTypeSpecific({
      ...typeSpecific,
      hotel: {
        ...typeSpecific.hotel,
        day_pricing: {
          ...typeSpecific?.hotel?.day_pricing,
          [dayKey]: {
            ...typeSpecific?.hotel?.day_pricing?.[dayKey],
            [priceField]: numValue,
          },
        },
      },
    });
  };

  const toggleAmenity = (amenity: string) => {
    const currentAmenities = typeSpecific?.hotel?.room_amenities || [];
    const updatedAmenities = currentAmenities.includes(amenity)
      ? currentAmenities.filter((a: string) => a !== amenity)
      : [...currentAmenities, amenity];
    
    handleFieldChange('room_amenities', updatedAmenities);
  };

  const commonAmenities = [
    'Air Conditioning', 'WiFi', 'TV', 'Mini Fridge', 'Coffee Maker',
    'Balcony', 'Private Bathroom', 'Shower', 'Bathtub', 'Hair Dryer', 
    'Towels', 'Daily Housekeeping', 'Room Service', 'Safe', 'Desk', 
    'Wardrobe', 'Iron', 'Ironing Board', 'Telephone', 'Alarm Clock'
  ];

  const bedTypes = [
    { value: 'single', label: 'Single Bed' },
    { value: 'double', label: 'Double Bed' },
    { value: 'queen', label: 'Queen Bed' },
    { value: 'king', label: 'King Bed' },
    { value: 'twin', label: 'Twin Beds' },
    { value: 'suite', label: 'Suite' }
  ];

  return (
    <div className="space-y-6">
      {/* Basic Room Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <Building className="h-5 w-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Room Information</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Room Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Type *
            </label>
            <input
              type="text"
              value={typeSpecific?.hotel?.room_type || ''}
              onChange={(e) => handleFieldChange('room_type', e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Deluxe, Suite, Standard"
            />
          </div>

          {/* Bed Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bed Type *
            </label>
            <div className="flex items-center gap-2">
              <Bed className="h-4 w-4 text-gray-400" />
              <select
                value={typeSpecific?.hotel?.bed_type || ''}
                onChange={(e) => handleFieldChange('bed_type', e.target.value)}
                required
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select bed type</option>
                {bedTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Max Occupancy */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Occupancy *
            </label>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-gray-400" />
              <input
                type="number"
                min="1"
                max="50"
                value={typeSpecific?.hotel?.max_occupancy || ''}
                onChange={(e) => handleFieldChange('max_occupancy', e.target.value ? parseInt(e.target.value) : undefined)}
                required
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., 2"
              />
            </div>
          </div>

          {/* Area (sq ft) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Area (sq ft) *
            </label>
            <input
              type="number"
              min="1"
              value={typeSpecific?.hotel?.area_sq_ft || ''}
              onChange={(e) => handleFieldChange('area_sq_ft', e.target.value ? parseInt(e.target.value) : undefined)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 300"
            />
          </div>

          {/* Room Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Number
            </label>
            <input
              type="text"
              value={typeSpecific?.hotel?.room_number || ''}
              onChange={(e) => handleFieldChange('room_number', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 101, 2A"
            />
          </div>

          {/* Floor */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Floor
            </label>
            <input
              type="number"
              min="0"
              value={typeSpecific?.hotel?.floor || ''}
              onChange={(e) => handleFieldChange('floor', e.target.value ? parseInt(e.target.value) : undefined)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 1, 2, 10"
            />
          </div>

          {/* View Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              View Type
            </label>
            <select
              value={typeSpecific?.hotel?.view_type || ''}
              onChange={(e) => handleFieldChange('view_type', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select view type</option>
              <option value="city_view">City View</option>
              <option value="ocean_view">Ocean View</option>
              <option value="mountain_view">Mountain View</option>
              <option value="garden_view">Garden View</option>
              <option value="pool_view">Pool View</option>
              <option value="no_view">No View</option>
            </select>
          </div>

          {/* Base Price per Night */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Base Price per Night (₹) *
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={typeSpecific?.hotel?.base_price_per_night || ''}
              onChange={(e) => handleFieldChange('base_price_per_night', e.target.value ? parseFloat(e.target.value) : undefined)}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., 1500"
            />
          </div>
        </div>
      </div>

      {/* Room Description */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-md font-semibold text-gray-900 mb-4">Room Description</h3>
        <textarea
          value={description ?? typeSpecific?.hotel?.description ?? ''}
          onChange={(e) => {
            const value = e.target.value;
            if (updateDescription) {
              updateDescription(value);
            }
            handleFieldChange('description', value);
          }}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          placeholder="Describe the room, its features, and what makes it special..."
          rows={5}
        />
      </div>

      {/* Room Amenities */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-md font-semibold text-gray-900 mb-4">Room Amenities</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {commonAmenities.map(amenity => (
            <label key={amenity} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={typeSpecific?.hotel?.room_amenities?.includes(amenity) || false}
                onChange={() => toggleAmenity(amenity)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{amenity}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Day-of-Week Pricing */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <IndianRupee className="h-5 w-5 text-purple-600" />
          <h3 className="text-md font-semibold text-gray-900">Day-of-Week Pricing</h3>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Set base price and sale price for each day category. Sale price is what the customer pays. Leave empty to use the variant&apos;s default price.
        </p>

        {[
          { key: 'monday_to_thursday', label: 'Monday to Thursday' },
          { key: 'friday', label: 'Friday' },
          { key: 'saturday', label: 'Saturday' },
          { key: 'sunday', label: 'Sunday' },
        ].map(({ key, label }) => (
          <div key={key} className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-800 mb-2">{label}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Base Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={typeSpecific?.hotel?.day_pricing?.[key]?.base_price || ''}
                  onChange={(e) => handleDayPricingChange(key, 'base_price', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Base price"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Sale Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={typeSpecific?.hotel?.day_pricing?.[key]?.sale_price || ''}
                  onChange={(e) => handleDayPricingChange(key, 'sale_price', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Sale price"
                />
              </div>
            </div>
          </div>
        ))}

        <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-100">
          <p className="text-sm font-medium text-gray-800 mb-2">Two Days Combo (total for 2-night stay)</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Base Price (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={typeSpecific?.hotel?.day_pricing?.two_day_combo?.base_price || ''}
                onChange={(e) => handleDayPricingChange('two_day_combo', 'base_price', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Combo base price"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Sale Price (₹)</label>
              <input
                type="number"
                min="0"
                step="1"
                value={typeSpecific?.hotel?.day_pricing?.two_day_combo?.sale_price || ''}
                onChange={(e) => handleDayPricingChange('two_day_combo', 'sale_price', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Combo sale price"
              />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Applied when a guest books exactly 2 nights, instead of summing individual night prices.
          </p>
        </div>

        <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
          <p className="text-xs text-purple-700">
            <strong>Priority:</strong> Specific date prices (Availability Calendar) override day-of-week prices. Day-of-week prices override the variant default. Leave empty to use default price for that day.
          </p>
        </div>
      </div>

      {/* Availability Calendar */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-green-600" />
          <h3 className="text-md font-semibold text-gray-900">Availability Calendar</h3>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Set pricing and room availability for specific dates. This allows you to have different prices for peak season, off-season, or special events.
        </p>
        <HotelAvailabilityCalendar
          availability={typeSpecific?.hotel?.availability_calendar || []}
          onAvailabilityChange={handleAvailabilityChange}
        />
      </div>

      {/* Room Status */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-md font-semibold text-gray-900 mb-4">Room Status</h3>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="is_active"
              value="true"
              checked={typeSpecific?.hotel?.is_active !== false}
              onChange={(e) => handleFieldChange('is_active', e.target.value === 'true')}
              className="text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Active (Available for booking)</span>
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="is_active"
              value="false"
              checked={typeSpecific?.hotel?.is_active === false}
              onChange={(e) => handleFieldChange('is_active', e.target.value === 'true')}
              className="text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Inactive (Not available for booking)</span>
          </label>
        </div>
      </div>
    </div>
  );
} 