'use client';

import { useState, useRef, useEffect } from 'react';
import { Clock, Calendar, Users, ChevronDown } from 'lucide-react';

interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

function TimePicker({ value, onChange, placeholder = 'Select time' }: TimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedHour, setSelectedHour] = useState('');
  const [selectedMinute, setSelectedMinute] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('AM');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const hourRef = useRef<HTMLDivElement>(null);
  const minuteRef = useRef<HTMLDivElement>(null);

  // Parse initial value
  useEffect(() => {
    if (value) {
      const [hours, minutes] = value.split(':');
      const hour24 = parseInt(hours);
      const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
      setSelectedHour(hour12.toString().padStart(2, '0'));
      setSelectedMinute(minutes);
      setSelectedPeriod(hour24 >= 12 ? 'PM' : 'AM');
    }
  }, [value]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Scroll selected items into view when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        if (hourRef.current && selectedHour) {
          const selectedEl = hourRef.current.querySelector(`[data-hour="${selectedHour}"]`);
          selectedEl?.scrollIntoView({ block: 'center' });
        }
        if (minuteRef.current && selectedMinute) {
          const selectedEl = minuteRef.current.querySelector(`[data-minute="${selectedMinute}"]`);
          selectedEl?.scrollIntoView({ block: 'center' });
        }
      }, 50);
    }
  }, [isOpen, selectedHour, selectedMinute]);

  const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0'));
  const minutes = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

  const handleTimeSelect = (hour: string, minute: string, period: 'AM' | 'PM') => {
    let hour24 = parseInt(hour);
    if (period === 'PM' && hour24 !== 12) hour24 += 12;
    if (period === 'AM' && hour24 === 12) hour24 = 0;
    const timeValue = `${hour24.toString().padStart(2, '0')}:${minute}`;
    onChange(timeValue);
  };

  const handleHourClick = (hour: string) => {
    setSelectedHour(hour);
    if (selectedMinute) {
      handleTimeSelect(hour, selectedMinute, selectedPeriod);
    }
  };

  const handleMinuteClick = (minute: string) => {
    setSelectedMinute(minute);
    if (selectedHour) {
      handleTimeSelect(selectedHour, minute, selectedPeriod);
      setIsOpen(false);
    }
  };

  const handlePeriodClick = (period: 'AM' | 'PM') => {
    setSelectedPeriod(period);
    if (selectedHour && selectedMinute) {
      handleTimeSelect(selectedHour, selectedMinute, period);
    }
  };

  const displayValue = value 
    ? `${selectedHour}:${selectedMinute} ${selectedPeriod}`
    : '';

  return (
    <div className="relative flex-1" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-left"
      >
        <span className={displayValue ? 'text-gray-900' : 'text-gray-400'}>
          {displayValue || placeholder}
        </span>
        <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
          <div className="flex">
            {/* Hours */}
            <div 
              ref={hourRef}
              className="flex-1 h-48 overflow-y-auto border-r border-gray-200 scrollbar-thin"
            >
              <div className="text-xs font-medium text-gray-500 text-center py-1 bg-gray-50 sticky top-0">
                Hour
              </div>
              {hours.map((hour) => (
                <button
                  key={hour}
                  type="button"
                  data-hour={hour}
                  onClick={() => handleHourClick(hour)}
                  className={`w-full py-2 text-center text-sm hover:bg-blue-50 transition-colors ${
                    selectedHour === hour ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-700'
                  }`}
                >
                  {hour}
                </button>
              ))}
            </div>

            {/* Minutes */}
            <div 
              ref={minuteRef}
              className="flex-1 h-48 overflow-y-auto border-r border-gray-200 scrollbar-thin"
            >
              <div className="text-xs font-medium text-gray-500 text-center py-1 bg-gray-50 sticky top-0">
                Min
              </div>
              {minutes.map((minute) => (
                <button
                  key={minute}
                  type="button"
                  data-minute={minute}
                  onClick={() => handleMinuteClick(minute)}
                  className={`w-full py-2 text-center text-sm hover:bg-blue-50 transition-colors ${
                    selectedMinute === minute ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-700'
                  }`}
                >
                  {minute}
                </button>
              ))}
            </div>

            {/* AM/PM */}
            <div className="w-16 h-48 flex flex-col">
              <div className="text-xs font-medium text-gray-500 text-center py-1 bg-gray-50">
                Period
              </div>
              <button
                type="button"
                onClick={() => handlePeriodClick('AM')}
                className={`flex-1 text-center text-sm font-medium hover:bg-blue-50 transition-colors ${
                  selectedPeriod === 'AM' ? 'bg-blue-100 text-blue-700' : 'text-gray-700'
                }`}
              >
                AM
              </button>
              <button
                type="button"
                onClick={() => handlePeriodClick('PM')}
                className={`flex-1 text-center text-sm font-medium hover:bg-blue-50 transition-colors ${
                  selectedPeriod === 'PM' ? 'bg-blue-100 text-blue-700' : 'text-gray-700'
                }`}
              >
                PM
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface VariantTimeSlotProps {
  formData: {
    time_slot?: {
      date?: Date;
      start_time?: string;
      end_time?: string;
      is_available: boolean;
      max_capacity?: number;
      current_bookings: number;
    };
  };
  updateFormData: (field: any, value: any) => void;
  updateNestedField: (field: string, nestedField: string, value: any) => void;
}

export default function VariantTimeSlot({ formData, updateFormData, updateNestedField }: VariantTimeSlotProps) {
  const handleDateChange = (dateString: string) => {
    const date = dateString ? new Date(dateString) : undefined;
    updateFormData('time_slot', {
      ...formData.time_slot,
      date
    });
  };

  const handleTimeSlotFieldChange = (field: string, value: any) => {
    updateFormData('time_slot', {
      ...formData.time_slot,
      [field]: value
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="h-5 w-5 text-yellow-600" />
        <h2 className="text-lg font-semibold text-gray-900">Time Slot Configuration</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <input
              type="date"
              value={formData.time_slot?.date ? new Date(formData.time_slot.date).toISOString().split('T')[0] : ''}
              onChange={(e) => handleDateChange(e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Availability Toggle */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Availability
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.time_slot?.is_available ?? true}
              onChange={(e) => handleTimeSlotFieldChange('is_available', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Available for booking</span>
          </label>
        </div>

        {/* Start Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Start Time
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <TimePicker
              value={formData.time_slot?.start_time || ''}
              onChange={(value) => handleTimeSlotFieldChange('start_time', value)}
              placeholder="Select start time"
            />
          </div>
        </div>

        {/* End Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            End Time
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <TimePicker
              value={formData.time_slot?.end_time || ''}
              onChange={(value) => handleTimeSlotFieldChange('end_time', value)}
              placeholder="Select end time"
            />
          </div>
        </div>

        {/* Max Capacity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Maximum Capacity
          </label>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              min="1"
              value={formData.time_slot?.max_capacity || ''}
              onChange={(e) => handleTimeSlotFieldChange('max_capacity', e.target.value ? parseInt(e.target.value) : undefined)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="50"
            />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Maximum number of bookings allowed
          </p>
        </div>

        {/* Current Bookings */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Current Bookings
          </label>
          <input
            type="number"
            min="0"
            value={formData.time_slot?.current_bookings || 0}
            onChange={(e) => handleTimeSlotFieldChange('current_bookings', parseInt(e.target.value) || 0)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0"
          />
          <p className="text-sm text-gray-500 mt-1">
            Number of existing bookings
          </p>
        </div>
      </div>

      {/* Capacity Status */}
      {formData.time_slot?.max_capacity && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-yellow-800">Capacity Status:</span>
            <span className={`text-sm font-bold ${
              (formData.time_slot.current_bookings || 0) >= formData.time_slot.max_capacity
                ? 'text-red-600'
                : (formData.time_slot.current_bookings || 0) >= (formData.time_slot.max_capacity * 0.8)
                  ? 'text-orange-600'
                  : 'text-green-600'
            }`}>
              {formData.time_slot.current_bookings || 0} / {formData.time_slot.max_capacity} booked
            </span>
          </div>
          {formData.time_slot.max_capacity > 0 && (
            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${Math.min(((formData.time_slot.current_bookings || 0) / formData.time_slot.max_capacity) * 100, 100)}%` 
                }}
              ></div>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Time slots are used for time-based products like movie tickets, hotel bookings, events, etc.
        </p>
      </div>
    </div>
  );
} 