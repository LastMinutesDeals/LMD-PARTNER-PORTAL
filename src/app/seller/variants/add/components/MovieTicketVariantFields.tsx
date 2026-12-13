'use client';

import { Film, Clock, MapPin, Users } from 'lucide-react';

interface MovieTicketVariantFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
}

export default function MovieTicketVariantFields({ typeSpecific, updateTypeSpecific }: MovieTicketVariantFieldsProps) {
  const handleFieldChange = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      movie: {
        ...typeSpecific.movie,
        [field]: value
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Film className="h-5 w-5 text-purple-600" />
        <h2 className="text-lg font-semibold text-gray-900">Movie Ticket Specific Fields</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Show Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Show Time *
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <input
              type="time"
              value={typeSpecific?.movie?.show_time || ''}
              onChange={(e) => handleFieldChange('show_time', e.target.value)}
              required
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Screen Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Screen Number
          </label>
          <input
            type="text"
            value={typeSpecific?.movie?.screen_number || ''}
            onChange={(e) => handleFieldChange('screen_number', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Screen 1, IMAX"
          />
        </div>

        {/* Seat Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seat Type
          </label>
          <select
            value={typeSpecific?.movie?.seat_type || ''}
            onChange={(e) => handleFieldChange('seat_type', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select seat type</option>
            <option value="standard">Standard</option>
            <option value="premium">Premium</option>
            <option value="vip">VIP</option>
            <option value="couple">Couple</option>
          </select>
        </div>

        {/* Seat Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seat Number
          </label>
          <input
            type="text"
            value={typeSpecific?.movie?.seat_number || ''}
            onChange={(e) => handleFieldChange('seat_number', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., A12, B15"
          />
        </div>

        {/* Hall Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hall Name
          </label>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={typeSpecific?.movie?.hall_name || ''}
              onChange={(e) => handleFieldChange('hall_name', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Main Hall, Premium Hall"
            />
          </div>
        </div>

        {/* Movie Language */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Movie Language
          </label>
          <input
            type="text"
            value={typeSpecific?.movie?.language || ''}
            onChange={(e) => handleFieldChange('language', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Hindi, English, Tamil"
          />
        </div>

        {/* Subtitles */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subtitles
          </label>
          <input
            type="text"
            value={typeSpecific?.movie?.subtitles || ''}
            onChange={(e) => handleFieldChange('subtitles', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., English, Hindi"
          />
        </div>

        {/* 3D/2D */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Format
          </label>
          <select
            value={typeSpecific?.movie?.format || ''}
            onChange={(e) => handleFieldChange('format', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select format</option>
            <option value="2d">2D</option>
            <option value="3d">3D</option>
            <option value="4dx">4DX</option>
            <option value="imax">IMAX</option>
          </select>
        </div>
      </div>

      {/* Additional Features */}
      <div className="mt-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Additional Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.movie?.is_recliner || false}
              onChange={(e) => handleFieldChange('is_recliner', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Recliner Seats</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.movie?.is_dolby || false}
              onChange={(e) => handleFieldChange('is_dolby', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Dolby Sound</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.movie?.is_atmos || false}
              onChange={(e) => handleFieldChange('is_atmos', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Dolby Atmos</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.movie?.is_accessible || false}
              onChange={(e) => handleFieldChange('is_accessible', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Wheelchair Accessible</span>
          </label>
        </div>
      </div>

      <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
        <p className="text-sm text-purple-800">
          <strong>Note:</strong> These fields help customers understand the specific movie ticket details and seating arrangements.
        </p>
      </div>
    </div>
  );
} 