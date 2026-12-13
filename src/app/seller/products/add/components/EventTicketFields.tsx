'use client';

import { Calendar, Clock, MapPin, Users } from 'lucide-react';
import { useEffect } from 'react';

interface EventTicketFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
  timing?: {
    start_date?: Date;
    end_date?: Date;
    daily_start_time?: string;
    daily_end_time?: string;
    timezone: string;
    is_recurring: boolean;
    recurring_pattern: string;
    excluded_dates: Date[];
    included_dates: Date[];
  };
  updateTiming?: (data: any) => void;
}

export default function EventTicketFields({ 
  typeSpecific, 
  updateTypeSpecific,
  timing,
  updateTiming
}: EventTicketFieldsProps) {
  
  // Debug: Log the data received by the component
  useEffect(() => {
    console.log('EventTicketFields received typeSpecific:', typeSpecific);
    console.log('EventTicketFields received typeSpecific.event:', typeSpecific?.event);
    console.log('Event start_date:', typeSpecific?.event?.start_date);
    console.log('Event end_date:', typeSpecific?.event?.end_date);
    console.log('Event duration:', typeSpecific?.event?.duration);
    console.log('Event capacity:', typeSpecific?.event?.capacity);
    console.log('Event venue:', typeSpecific?.event?.venue);
    console.log('Venue name:', typeSpecific?.event?.venue?.name);
    console.log('Venue address:', typeSpecific?.event?.venue?.address);
    console.log('Venue city:', typeSpecific?.event?.venue?.city);
    console.log('Event type:', typeSpecific?.event?.event_type);
  }, [typeSpecific]);
  const updateField = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      event: {
        ...typeSpecific.event,
        [field]: value
      }
    });
  };

  const updateVenue = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      event: {
        ...typeSpecific.event,
        venue: {
          ...typeSpecific.event?.venue,
          [field]: value
        }
      }
    });
  };

  const handleTimingChange = (field: string, value: any) => {
    if (updateTiming) {
      updateTiming({
        ...timing,
        [field]: value
      });
    }
  };

  const eventTypes = [
    'Concert', 'Sports', 'Theater', 'Comedy', 'Workshop', 'Conference',
    'Exhibition', 'Festival', 'Seminar', 'Webinar', 'Meetup', 'Party'
  ];

  const updateEventType = (eventType: string, isChecked: boolean) => {
    const currentEventTypes = typeSpecific.event?.event_type || [];
    const updatedEventTypes = isChecked 
      ? [...currentEventTypes, eventType]
      : currentEventTypes.filter((et: string) => et !== eventType);
    
    updateField('event_type', updatedEventTypes);
  };

  // Helper function to format date for date input
  const formatDateForInput = (date: any) => {
    if (!date) return '';
    try {
      const dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) return '';
      return dateObj.toISOString().split('T')[0];
    } catch {
      return '';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-5 w-5 text-red-600" />
        <h2 className="text-lg font-semibold text-gray-900">Event Ticket Details</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Start Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </label>
          <input
            type="date"
            value={formatDateForInput(typeSpecific.event?.start_date)}
            onChange={(e) => updateField('start_date', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        {/* End Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Date
          </label>
          <input
            type="date"
            value={formatDateForInput(typeSpecific.event?.end_date)}
            onChange={(e) => updateField('end_date', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        {/* Event Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Duration *
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <input
                type="number"
                min="0"
                max="24"
                value={Math.floor(typeSpecific.event?.duration || 0)}
                onChange={(e) => {
                  const hours = parseInt(e.target.value) || 0;
                  const currentMinutes = Math.round(((typeSpecific.event?.duration || 0) % 1) * 60);
                  updateField('duration', hours + currentMinutes / 60);
                }}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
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
                value={Math.round(((typeSpecific.event?.duration || 0) % 1) * 60)}
                onChange={(e) => {
                  const minutes = Math.min(59, Math.max(0, parseInt(e.target.value) || 0));
                  const currentHours = Math.floor(typeSpecific.event?.duration || 0);
                  updateField('duration', currentHours + minutes / 60);
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="30"
              />
              <span className="text-xs text-gray-500 mt-1 block">Minutes</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {typeSpecific.event?.duration ? `Total: ${Math.floor(typeSpecific.event.duration)}h ${Math.round((typeSpecific.event.duration % 1) * 60)}m` : ''}
          </p>
        </div>

        {/* Capacity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Capacity *
          </label>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              value={typeSpecific.event?.capacity || ''}
              onChange={(e) => updateField('capacity', parseInt(e.target.value) || 0)}
              required
              min="1"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="100"
            />
          </div>
        </div>

        {/* Event Types */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Type *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {eventTypes.map((eventType) => (
              <div key={eventType} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`event-${eventType}`}
                  checked={typeSpecific.event?.event_type?.includes(eventType) || false}
                  onChange={(e) => updateEventType(eventType, e.target.checked)}
                  className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                />
                <label htmlFor={`event-${eventType}`} className="text-sm text-gray-700">
                  {eventType}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Venue Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Venue Name *
          </label>
          <input
            type="text"
            value={typeSpecific.event?.venue?.name || ''}
            onChange={(e) => updateVenue('name', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
            placeholder="Enter venue name"
          />
        </div>



        {/* Venue Address */}
        <div className="md:col-span-2">
          <h3 className="text-md font-medium text-gray-700 mb-3">Venue Address</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Street Address *
              </label>
              <input
                type="text"
                value={typeSpecific.event?.venue?.address || ''}
                onChange={(e) => updateVenue('address', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Enter venue address"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                value={typeSpecific.event?.venue?.city || ''}
                onChange={(e) => updateVenue('city', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Enter city"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State/Province
              </label>
              <input
                type="text"
                value={typeSpecific.event?.venue?.state || ''}
                onChange={(e) => updateVenue('state', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Enter state"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Postal Code
              </label>
              <input
                type="text"
                value={typeSpecific.event?.venue?.postal_code || ''}
                onChange={(e) => updateVenue('postal_code', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Enter postal code"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country
              </label>
              <input
                type="text"
                value={typeSpecific.event?.venue?.country || ''}
                onChange={(e) => updateVenue('country', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Enter country"
              />
            </div>
          </div>
        </div>

        {/* Age Restriction */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Age Restriction
          </label>
          <select
            value={typeSpecific.event?.age_restriction || ''}
            onChange={(e) => updateField('age_restriction', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">No restriction</option>
            <option value="18+">18+</option>
            <option value="21+">21+</option>
            <option value="All ages">All ages</option>
          </select>
        </div>

        {/* Dress Code */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dress Code
          </label>
          <select
            value={typeSpecific.event?.dress_code || ''}
            onChange={(e) => updateField('dress_code', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <option value="">No dress code</option>
            <option value="Casual">Casual</option>
            <option value="Smart Casual">Smart Casual</option>
            <option value="Formal">Formal</option>
            <option value="Black Tie">Black Tie</option>
          </select>
        </div>

        {/* Food & Beverages */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="food_beverages"
              checked={typeSpecific.event?.food_beverages || false}
              onChange={(e) => updateField('food_beverages', e.target.checked)}
              className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
            />
            <label htmlFor="food_beverages" className="text-sm font-medium text-gray-700">
              Food and beverages included
            </label>
          </div>
        </div>

        {/* Parking Available */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="parking_available"
              checked={typeSpecific.event?.parking_available || false}
              onChange={(e) => updateField('parking_available', e.target.checked)}
              className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
            />
            <label htmlFor="parking_available" className="text-sm font-medium text-gray-700">
              Parking available
            </label>
          </div>
        </div>
      </div>

      {/* Time Slot Details Section */}
      {updateTiming && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="h-5 w-5 text-blue-600" />
            <h3 className="text-md font-medium text-gray-900">Time Slot & Schedule</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Start Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Schedule Start Date
              </label>
              <input
                type="date"
                value={timing?.start_date ? new Date(timing.start_date).toISOString().split('T')[0] : ''}
                onChange={(e) => handleTimingChange('start_date', e.target.value ? new Date(e.target.value) : undefined)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Schedule End Date
              </label>
              <input
                type="date"
                value={timing?.end_date ? new Date(timing.end_date).toISOString().split('T')[0] : ''}
                onChange={(e) => handleTimingChange('end_date', e.target.value ? new Date(e.target.value) : undefined)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Daily Start Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Daily Start Time
              </label>
              <input
                type="time"
                value={timing?.daily_start_time || ''}
                onChange={(e) => handleTimingChange('daily_start_time', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Daily End Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Daily End Time
              </label>
              <input
                type="time"
                value={timing?.daily_end_time || ''}
                onChange={(e) => handleTimingChange('daily_end_time', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Timezone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Timezone
              </label>
              <select
                value={timing?.timezone || 'UTC'}
                onChange={(e) => handleTimingChange('timezone', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="UTC">UTC</option>
                <option value="Asia/Kolkata">IST (Asia/Kolkata)</option>
                <option value="America/New_York">EST (America/New_York)</option>
                <option value="America/Los_Angeles">PST (America/Los_Angeles)</option>
                <option value="Europe/London">GMT (Europe/London)</option>
              </select>
            </div>

            {/* Is Recurring */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recurring Event
              </label>
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={timing?.is_recurring || false}
                  onChange={(e) => handleTimingChange('is_recurring', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">This event repeats</span>
              </label>
            </div>

            {/* Recurring Pattern */}
            {timing?.is_recurring && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Recurring Pattern
                </label>
                <select
                  value={timing?.recurring_pattern || 'daily'}
                  onChange={(e) => handleTimingChange('recurring_pattern', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
            )}
          </div>

          <div className="mt-3 p-3 bg-white border border-gray-200 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>Note:</strong> Time slot information helps manage event scheduling and availability. 
              Set the start and end dates for when this event is available, and specify daily operating hours.
            </p>
          </div>
        </div>
      )}
    </div>
  );
} 