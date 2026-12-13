'use client';

import { Wrench, Clock, MapPin, User } from 'lucide-react';

interface ServiceVariantFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
}

export default function ServiceVariantFields({ typeSpecific, updateTypeSpecific }: ServiceVariantFieldsProps) {
  const handleFieldChange = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      service: {
        ...typeSpecific.service,
        [field]: value
      }
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Wrench className="h-5 w-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-900">Service Specific Fields</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Service Time Start */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Start Time *
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <input
              type="time"
              value={typeSpecific?.service?.service_time?.start || ''}
              onChange={(e) => handleFieldChange('service_time', {
                ...typeSpecific?.service?.service_time,
                start: e.target.value
              })}
              required
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Service Time End */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service End Time *
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <input
              type="time"
              value={typeSpecific?.service?.service_time?.end || ''}
              onChange={(e) => handleFieldChange('service_time', {
                ...typeSpecific?.service?.service_time,
                end: e.target.value
              })}
              required
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Service Provider ID */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Provider ID
          </label>
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={typeSpecific?.service?.provider_id || ''}
              onChange={(e) => handleFieldChange('provider_id', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter provider ID"
            />
          </div>
        </div>

        {/* Service Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Location
          </label>
          <select
            value={typeSpecific?.service?.service_location || ''}
            onChange={(e) => handleFieldChange('service_location', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select service location</option>
            <option value="onsite">On-site (Customer Location)</option>
            <option value="remote">Remote (Online/Virtual)</option>
            <option value="provider_location">Provider Location</option>
          </select>
        </div>

        {/* Service Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Type
          </label>
          <select
            value={typeSpecific?.service?.service_type || ''}
            onChange={(e) => handleFieldChange('service_type', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select service type</option>
            <option value="consultation">Consultation</option>
            <option value="repair">Repair</option>
            <option value="maintenance">Maintenance</option>
            <option value="installation">Installation</option>
            <option value="cleaning">Cleaning</option>
            <option value="training">Training</option>
            <option value="support">Support</option>
            <option value="custom">Custom Service</option>
          </select>
        </div>

        {/* Service Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Category
          </label>
          <input
            type="text"
            value={typeSpecific?.service?.service_category || ''}
            onChange={(e) => handleFieldChange('service_category', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Home Services, IT Services"
          />
        </div>

        {/* Service Address */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Address
          </label>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={typeSpecific?.service?.service_address || ''}
              onChange={(e) => handleFieldChange('service_address', e.target.value)}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter service address"
            />
          </div>
        </div>

        {/* Service Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Duration
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <input
                type="number"
                min="0"
                max="24"
                value={Math.floor(typeSpecific?.service?.duration || 0)}
                onChange={(e) => {
                  const hours = parseInt(e.target.value) || 0;
                  const currentMinutes = Math.round(((typeSpecific?.service?.duration || 0) % 1) * 60);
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
                value={Math.round(((typeSpecific?.service?.duration || 0) % 1) * 60)}
                onChange={(e) => {
                  const minutes = Math.min(59, Math.max(0, parseInt(e.target.value) || 0));
                  const currentHours = Math.floor(typeSpecific?.service?.duration || 0);
                  handleFieldChange('duration', currentHours + minutes / 60);
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="30"
              />
              <span className="text-xs text-gray-500 mt-1 block">Minutes</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {typeSpecific?.service?.duration ? `Total: ${Math.floor(typeSpecific.service.duration)}h ${Math.round((typeSpecific.service.duration % 1) * 60)}m` : ''}
          </p>
        </div>

        {/* Service Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Date
          </label>
          <input
            type="date"
            value={typeSpecific?.service?.service_date || ''}
            onChange={(e) => handleFieldChange('service_date', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Equipment Required */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Equipment Required
          </label>
          <input
            type="text"
            value={typeSpecific?.service?.equipment_required || ''}
            onChange={(e) => handleFieldChange('equipment_required', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., Laptop, Tools"
          />
        </div>
      </div>

      {/* Service Features */}
      <div className="mt-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Service Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.service?.is_urgent || false}
              onChange={(e) => handleFieldChange('is_urgent', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Urgent Service</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.service?.has_warranty || false}
              onChange={(e) => handleFieldChange('has_warranty', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Warranty Included</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.service?.has_insurance || false}
              onChange={(e) => handleFieldChange('has_insurance', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Insurance Covered</span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={typeSpecific?.service?.has_follow_up || false}
              onChange={(e) => handleFieldChange('has_follow_up', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Follow-up Included</span>
          </label>
        </div>
      </div>

      {/* Service Requirements */}
      <div className="mt-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Service Requirements</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Special Requirements
            </label>
            <textarea
              value={typeSpecific?.service?.special_requirements || ''}
              onChange={(e) => handleFieldChange('special_requirements', e.target.value)}
              rows={3}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Any special requirements or instructions for the service..."
            />
          </div>
        </div>
      </div>

      <div className="mt-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
        <p className="text-sm text-indigo-800">
          <strong>Note:</strong> These fields help customers understand the specific service details and requirements.
        </p>
      </div>
    </div>
  );
} 