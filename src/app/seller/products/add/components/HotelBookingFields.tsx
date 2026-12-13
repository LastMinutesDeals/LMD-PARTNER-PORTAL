'use client';

import { Hotel, Clock, MapPin, Star, Users } from 'lucide-react';
// import RichTextEditor from './RichTextEditor';
import HotelVariantManager from './HotelVariantManager';

interface HotelBookingFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
  onAmenityClick?: (amenity: string) => void;
}

export default function HotelBookingFields({ typeSpecific, updateTypeSpecific, onAmenityClick }: HotelBookingFieldsProps) {
  const updateField = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      hotel: {
        ...typeSpecific.hotel,
        [field]: value
      }
    });
  };

  const updateLocation = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      hotel: {
        ...typeSpecific.hotel,
        location: {
          ...typeSpecific.hotel?.location,
          [field]: value
        }
      }
    });
  };

  const amenities = [
    'WiFi', 'Parking', 'Restaurant', 'Swimming Pool', 'Gym', 'Spa', 
    'Air Conditioning', 'Room Service', 'Laundry', 'Business Center',
    'Conference Room', 'Bar', 'Garden', 'Terrace', 'Airport Shuttle', 'Bonfire',
    'Games', 'Music', 'Private Bonfire', 'Private Dining Area', 'Private BBQ Setup', 'Private Lawn', 'Private Riverside Beach', 'Private Mini Pool', 'Private Washroom', 'Private Hammock', 'Private Garden', 'AC', 'Private Riverside Dining Area', 'Outdoor Private 2-Seater Jacuzzi', 'Private 2-Seater Swing'
  ];

  const updateAmenity = (amenity: string, isChecked: boolean) => {
    const currentAmenities = typeSpecific.hotel?.amenities || [];
    const updatedAmenities = isChecked 
      ? [...currentAmenities, amenity]
      : currentAmenities.filter((a: string) => a !== amenity);
    
    updateField('amenities', updatedAmenities);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-6">
        <Hotel className="h-5 w-5 text-green-600" />
        <h2 className="text-lg font-semibold text-gray-900">Hotel Booking Details</h2>
      </div>

      <div className="space-y-8">
        {/* Hotel Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Check-in Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Check-in Time *
            </label>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-400" />
              <input
                type="time"
                value={typeSpecific.hotel?.check_in_time || ''}
                onChange={(e) => updateField('check_in_time', e.target.value)}
                required
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {/* Check-out Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Check-out Time *
            </label>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gray-400" />
              <input
                type="time"
                value={typeSpecific.hotel?.check_out_time || ''}
                onChange={(e) => updateField('check_out_time', e.target.value)}
                required
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {/* Star Rating */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Star Rating *
            </label>
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-gray-400" />
              <select
                value={typeSpecific.hotel?.star_rating || ''}
                onChange={(e) => updateField('star_rating', parseInt(e.target.value))}
                required
                className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select Star Rating</option>
                <option value="1">1 Star</option>
                <option value="2">2 Stars</option>
                <option value="3">3 Stars</option>
                <option value="4">4 Stars</option>
                <option value="5">5 Stars</option>
              </select>
            </div>
          </div>

          {/* Pet Friendly */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pet Policy
            </label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="pet_friendly"
                  value="true"
                  checked={typeSpecific.hotel?.pet_friendly === true}
                  onChange={(e) => updateField('pet_friendly', e.target.value === 'true')}
                  className="text-green-600 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Pet Friendly</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="pet_friendly"
                  value="false"
                  checked={typeSpecific.hotel?.pet_friendly === false}
                  onChange={(e) => updateField('pet_friendly', e.target.value === 'true')}
                  className="text-green-600 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">No Pets</span>
              </label>
            </div>
          </div>

          {/* Smoking Policy */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Smoking Policy
            </label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="smoking_allowed"
                  value="true"
                  checked={typeSpecific.hotel?.smoking_allowed === true}
                  onChange={(e) => updateField('smoking_allowed', e.target.value === 'true')}
                  className="text-green-600 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Smoking Allowed</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  name="smoking_allowed"
                  value="false"
                  checked={typeSpecific.hotel?.smoking_allowed === false}
                  onChange={(e) => updateField('smoking_allowed', e.target.value === 'true')}
                  className="text-green-600 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Non-Smoking</span>
              </label>
            </div>
          </div>
        </div>

        {/* Hotel Location */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Hotel Location
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address Line 1 *
              </label>
              <input
                type="text"
                value={typeSpecific.hotel?.location?.address || ''}
                onChange={(e) => updateLocation('address', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Street address"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address Line 2
              </label>
              <input
                type="text"
                value={typeSpecific.hotel?.location?.address_line_2 || ''}
                onChange={(e) => updateLocation('address_line_2', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Apartment, suite, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                value={typeSpecific.hotel?.location?.city || ''}
                onChange={(e) => updateLocation('city', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="City"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State/Province *
              </label>
              <input
                type="text"
                value={typeSpecific.hotel?.location?.state || ''}
                onChange={(e) => updateLocation('state', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="State or province"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country *
              </label>
              <input
                type="text"
                value={typeSpecific.hotel?.location?.country || ''}
                onChange={(e) => updateLocation('country', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Country"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Postal Code *
              </label>
              <input
                type="text"
                value={typeSpecific.hotel?.location?.pincode || ''}
                onChange={(e) => updateLocation('pincode', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Postal code"
              />
            </div>
          </div>
        </div>

        {/* Hotel Amenities */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-4">Hotel Amenities</h3>
          <p className="text-sm text-gray-600 mb-3">
            Click on amenity names to add them to the hotel amenities list below.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {amenities.map(amenity => (
              <div key={amenity} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={typeSpecific.hotel?.amenities?.includes(amenity) || false}
                  onChange={(e) => updateAmenity(amenity, e.target.checked)}
                  className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                />
                <span 
                  className={`text-sm text-gray-700 ${onAmenityClick ? 'cursor-pointer hover:text-blue-600 hover:underline' : ''}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (onAmenityClick) {
                      onAmenityClick(amenity);
                    }
                  }}
                >
                  {amenity}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Hotel Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hotel Description
          </label>
          {/* Switched from rich text editor to simple textarea */}
          <textarea
            value={typeSpecific.hotel?.description || ''}
            onChange={(e) => updateField('description', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 min-h-[120px]"
            placeholder="Describe your hotel, its unique features, and what makes it special..."
          />
        </div>

        {/* Room Variants Management */}
        <div>
          <h3 className="text-md font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="h-4 w-4" />
            Room Variants & Availability
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            Add different room types and manage their availability calendars. Each room variant will have its own pricing and availability.
          </p>
          <HotelVariantManager
            variants={typeSpecific.hotel?.variants || []}
            onVariantsChange={(variants) => updateField('variants', variants)}
          />
        </div>
      </div>
    </div>
  );
} 