'use client';

import { Calendar, MapPin, Users, Star, Clock } from 'lucide-react';

interface EventTicketVariantFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
  timeSlot?: {
    date?: Date;
    start_time?: string;
    end_time?: string;
    is_available: boolean;
    max_capacity?: number;
    current_bookings: number;
  };
  updateTimeSlot?: (data: any) => void;
}

export default function EventTicketVariantFields({ 
  typeSpecific, 
  updateTypeSpecific,
  timeSlot,
  updateTimeSlot 
}: EventTicketVariantFieldsProps) {
  const handleFieldChange = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      event: {
        ...typeSpecific.event,
        [field]: value
      }
    });
  };

  const handleTimeSlotChange = (field: string, value: any) => {
    if (updateTimeSlot) {
      updateTimeSlot({
        ...timeSlot,
        [field]: value
      });
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-5 w-5 text-red-600" />
        <h2 className="text-lg font-semibold text-gray-900">Event Ticket Specific Fields</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Ticket Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ticket Type *
          </label>
          <select
            value={typeSpecific?.event?.ticket_type || ''}
            onChange={(e) => handleFieldChange('ticket_type', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select ticket type</option>
            <option value="general">General</option>
            <option value="vip">VIP</option>
            <option value="premium">Premium</option>
            <option value="backstage">Backstage</option>
          </select>
        </div>

        {/* Seat Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seat Section
          </label>
          <input
            type="text"
            value={typeSpecific?.event?.seat_section || ''}
            onChange={(e) => handleFieldChange('seat_section', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Section A, VIP Area"
          />
        </div>

        {/* Seat Number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seat Number
          </label>
          <input
            type="text"
            value={typeSpecific?.event?.seat_number || ''}
            onChange={(e) => handleFieldChange('seat_number', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., A12, VIP-1"
          />
        </div>

        {/* Access Level */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Access Level
          </label>
          <select
            value={typeSpecific?.event?.access_level || ''}
            onChange={(e) => handleFieldChange('access_level', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select access level</option>
            <option value="standard">Standard</option>
            <option value="premium">Premium</option>
            <option value="vip">VIP</option>
          </select>
        </div>

        {/* Event Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Name
          </label>
          <input
            type="text"
            value={typeSpecific?.event?.event_name || ''}
            onChange={(e) => handleFieldChange('event_name', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter event name"
          />
        </div>

        {/* Event Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Type
          </label>
          <select
            value={typeSpecific?.event?.event_type || ''}
            onChange={(e) => handleFieldChange('event_type', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select event type</option>
            <option value="concert">Concert</option>
            <option value="sports">Sports</option>
            <option value="theater">Theater</option>
            <option value="comedy">Comedy</option>
            <option value="conference">Conference</option>
            <option value="exhibition">Exhibition</option>
            <option value="workshop">Workshop</option>
          </select>
        </div>

        {/* Venue */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Venue
          </label>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={typeSpecific?.event?.venue || ''}
              onChange={(e) => handleFieldChange('venue', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter venue name"
            />
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location
          </label>
          <input
            type="text"
            value={typeSpecific?.event?.location || ''}
            onChange={(e) => handleFieldChange('location', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Downtown, Stadium"
          />
        </div>

        {/* Event Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Date
          </label>
          <input
            type="date"
            value={typeSpecific?.event?.event_date || ''}
            onChange={(e) => handleFieldChange('event_date', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Event Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Time
          </label>
          <input
            type="time"
            value={typeSpecific?.event?.event_time || ''}
            onChange={(e) => handleFieldChange('event_time', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <input
                type="number"
                min="0"
                max="24"
                value={Math.floor(typeSpecific?.event?.duration || 0)}
                onChange={(e) => {
                  const hours = parseInt(e.target.value) || 0;
                  const currentMinutes = Math.round(((typeSpecific?.event?.duration || 0) % 1) * 60);
                  handleFieldChange('duration', hours + currentMinutes / 60);
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="1"
              />
              <span className="text-xs text-gray-500 mt-1 block">Hours</span>
            </div>
            <span className="text-gray-500 font-medium">:</span>
            <div className="flex-1">
              <input
                type="number"
                min="0"
                max="59"
                value={Math.round(((typeSpecific?.event?.duration || 0) % 1) * 60)}
                onChange={(e) => {
                  const minutes = Math.min(59, Math.max(0, parseInt(e.target.value) || 0));
                  const currentHours = Math.floor(typeSpecific?.event?.duration || 0);
                  handleFieldChange('duration', currentHours + minutes / 60);
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="30"
              />
              <span className="text-xs text-gray-500 mt-1 block">Minutes</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {typeSpecific?.event?.duration ? `Total: ${Math.floor(typeSpecific.event.duration)}h ${Math.round((typeSpecific.event.duration % 1) * 60)}m` : ''}
          </p>
        </div>

        {/* Age Restriction */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Age Restriction
          </label>
          <input
            type="text"
            value={typeSpecific?.event?.age_restriction || ''}
            onChange={(e) => handleFieldChange('age_restriction', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 18+, All Ages"
          />
        </div>
      </div>

      {/* Time Slot Details */}
      {updateTimeSlot && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-5 w-5 text-blue-600" />
            <h3 className="text-md font-medium text-gray-900">Time Slot Details</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Time Slot Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slot Date
              </label>
              <input
                type="date"
                value={timeSlot?.date ? new Date(timeSlot.date).toISOString().split('T')[0] : ''}
                onChange={(e) => handleTimeSlotChange('date', e.target.value ? new Date(e.target.value) : undefined)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Start Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Time
              </label>
              <input
                type="time"
                value={timeSlot?.start_time || ''}
                onChange={(e) => handleTimeSlotChange('start_time', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* End Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Time
              </label>
              <input
                type="time"
                value={timeSlot?.end_time || ''}
                onChange={(e) => handleTimeSlotChange('end_time', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Max Capacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Capacity
              </label>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                <input
                  type="number"
                  min="1"
                  value={timeSlot?.max_capacity || ''}
                  onChange={(e) => handleTimeSlotChange('max_capacity', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="50"
                />
              </div>
            </div>

            {/* Current Bookings */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Current Bookings
              </label>
              <input
                type="number"
                min="0"
                value={timeSlot?.current_bookings || 0}
                onChange={(e) => handleTimeSlotChange('current_bookings', parseInt(e.target.value) || 0)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="0"
                readOnly
              />
            </div>

            {/* Availability Toggle */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Slot Availability
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={timeSlot?.is_available ?? true}
                  onChange={(e) => handleTimeSlotChange('is_available', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">Available for booking</span>
              </label>
            </div>
          </div>

          {/* Capacity Status */}
          {timeSlot?.max_capacity && timeSlot.max_capacity > 0 && (
            <div className="mt-4 p-3 bg-white border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Capacity Status:</span>
                <span className={`text-sm font-bold ${
                  (timeSlot.current_bookings || 0) >= timeSlot.max_capacity
                    ? 'text-red-600'
                    : (timeSlot.current_bookings || 0) >= (timeSlot.max_capacity * 0.8)
                      ? 'text-orange-600'
                      : 'text-green-600'
                }`}>
                  {timeSlot.current_bookings || 0} / {timeSlot.max_capacity} booked
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${Math.min(((timeSlot.current_bookings || 0) / timeSlot.max_capacity) * 100, 100)}%` 
                  }}
                ></div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Event Features */}
      <div className="mt-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Event Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.event?.has_food || false}
              onChange={(e) => handleFieldChange('has_food', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Food & Beverages</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.event?.has_merchandise || false}
              onChange={(e) => handleFieldChange('has_merchandise', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Merchandise Available</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.event?.has_meet_greet || false}
              onChange={(e) => handleFieldChange('has_meet_greet', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Meet & Greet</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.event?.has_photo_op || false}
              onChange={(e) => handleFieldChange('has_photo_op', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Photo Opportunity</span>
          </label>
        </div>
      </div>

      <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-800">
          <strong>Note:</strong> These fields help customers understand the specific event details and ticket benefits.
        </p>
      </div>
    </div>
  );
} 