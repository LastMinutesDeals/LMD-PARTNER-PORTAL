'use client';

import { Wrench, Clock, MapPin, Users } from 'lucide-react';

interface ServiceFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
}

export default function ServiceFields({ typeSpecific, updateTypeSpecific }: ServiceFieldsProps) {
  const updateField = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      service: {
        ...typeSpecific.service,
        [field]: value
      }
    });
  };

  const updateLocation = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      service: {
        ...typeSpecific.service,
        location: {
          ...typeSpecific.service?.location,
          [field]: value
        }
      }
    });
  };

  const serviceCategories = [
    'Consultation', 'Repair', 'Installation', 'Maintenance', 'Cleaning',
    'Design', 'Development', 'Marketing', 'Legal', 'Financial', 'Health',
    'Education', 'Transportation', 'Entertainment', 'Beauty', 'Fitness'
  ];

  const updateServiceCategory = (category: string, isChecked: boolean) => {
    const currentCategories = typeSpecific.service?.service_category || [];
    const updatedCategories = isChecked 
      ? [...currentCategories, category]
      : currentCategories.filter((c: string) => c !== category);
    
    updateField('service_category', updatedCategories);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Wrench className="h-5 w-5 text-indigo-600" />
        <h2 className="text-lg font-semibold text-gray-900">Service Details</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Service Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Duration *
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <div className="flex-1">
              <input
                type="number"
                min="0"
                max="24"
                value={Math.floor(typeSpecific.service?.duration || 0)}
                onChange={(e) => {
                  const hours = parseInt(e.target.value) || 0;
                  const currentMinutes = Math.round(((typeSpecific.service?.duration || 0) % 1) * 60);
                  updateField('duration', hours + currentMinutes / 60);
                }}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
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
                value={Math.round(((typeSpecific.service?.duration || 0) % 1) * 60)}
                onChange={(e) => {
                  const minutes = Math.min(59, Math.max(0, parseInt(e.target.value) || 0));
                  const currentHours = Math.floor(typeSpecific.service?.duration || 0);
                  updateField('duration', currentHours + minutes / 60);
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="30"
              />
              <span className="text-xs text-gray-500 mt-1 block">Minutes</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {typeSpecific.service?.duration ? `Total: ${Math.floor(typeSpecific.service.duration)}h ${Math.round((typeSpecific.service.duration % 1) * 60)}m` : ''}
          </p>
        </div>

        {/* Service Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Type *
          </label>
          <select
            value={typeSpecific.service?.service_type || ''}
            onChange={(e) => updateField('service_type', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Service Type</option>
            <option value="on-site">On-site</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="pickup">Pickup & Delivery</option>
          </select>
        </div>

        {/* Service Categories */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Categories *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {serviceCategories.map((category) => (
              <div key={category} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`service-${category}`}
                  checked={typeSpecific.service?.service_category?.includes(category) || false}
                  onChange={(e) => updateServiceCategory(category, e.target.checked)}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor={`service-${category}`} className="text-sm text-gray-700">
                  {category}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Service Provider Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Provider Name *
          </label>
          <input
            type="text"
            value={typeSpecific.service?.provider_name || ''}
            onChange={(e) => updateField('provider_name', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Enter service provider name"
          />
        </div>

        {/* Experience Years */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Years of Experience *
          </label>
          <input
            type="number"
            value={typeSpecific.service?.experience_years || ''}
            onChange={(e) => updateField('experience_years', parseInt(e.target.value) || 0)}
            required
            min="0"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="5"
          />
        </div>

        {/* Location Details */}
        <div className="md:col-span-2">
          <h3 className="text-md font-medium text-gray-700 mb-3">Service Location</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <input
                type="text"
                value={typeSpecific.service?.location?.address || ''}
                onChange={(e) => updateLocation('address', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter service address"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                value={typeSpecific.service?.location?.city || ''}
                onChange={(e) => updateLocation('city', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter city"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                State
              </label>
              <input
                type="text"
                value={typeSpecific.service?.location?.state || ''}
                onChange={(e) => updateLocation('state', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter state"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Country *
              </label>
              <input
                type="text"
                value={typeSpecific.service?.location?.country || ''}
                onChange={(e) => updateLocation('country', e.target.value)}
                required
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Enter country"
              />
            </div>
          </div>
        </div>

        {/* Service Area */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Area (km radius)
          </label>
          <input
            type="number"
            value={typeSpecific.service?.service_area || ''}
            onChange={(e) => updateField('service_area', parseFloat(e.target.value) || 0)}
            min="0"
            step="0.1"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="10"
          />
        </div>

        {/* Availability */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Availability *
          </label>
          <select
            value={typeSpecific.service?.availability || ''}
            onChange={(e) => updateField('availability', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select Availability</option>
            <option value="immediate">Immediate</option>
            <option value="same_day">Same Day</option>
            <option value="next_day">Next Day</option>
            <option value="within_week">Within Week</option>
            <option value="by_appointment">By Appointment</option>
          </select>
        </div>

        {/* Licensed/Certified */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="licensed_certified"
              checked={typeSpecific.service?.licensed_certified || false}
              onChange={(e) => updateField('licensed_certified', e.target.checked)}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="licensed_certified" className="text-sm font-medium text-gray-700">
              Licensed/Certified professional
            </label>
          </div>
        </div>

        {/* Insurance Coverage */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="insurance_coverage"
              checked={typeSpecific.service?.insurance_coverage || false}
              onChange={(e) => updateField('insurance_coverage', e.target.checked)}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="insurance_coverage" className="text-sm font-medium text-gray-700">
              Insurance coverage available
            </label>
          </div>
        </div>

        {/* Warranty */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="warranty_provided"
              checked={typeSpecific.service?.warranty_provided || false}
              onChange={(e) => updateField('warranty_provided', e.target.checked)}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="warranty_provided" className="text-sm font-medium text-gray-700">
              Warranty provided for service
            </label>
          </div>
        </div>
      </div>
    </div>
  );
} 