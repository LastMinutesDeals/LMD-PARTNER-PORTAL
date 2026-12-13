'use client';

import { Utensils, Clock, Users } from 'lucide-react';

interface BuffetTicketFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
}

export default function BuffetTicketFields({ typeSpecific, updateTypeSpecific }: BuffetTicketFieldsProps) {
  const updateField = (field: string, value: any) => {
    updateTypeSpecific({
      ...typeSpecific,
      buffet: {
        ...typeSpecific.buffet,
        [field]: value
      }
    });
  };

  const cuisineTypes = [
    'Indian', 'Chinese', 'Italian', 'Mexican', 'Thai', 'Japanese', 
    'Mediterranean', 'American', 'French', 'Korean', 'Vietnamese', 'Lebanese'
  ];

  const updateCuisineType = (cuisine: string, isChecked: boolean) => {
    const currentCuisines = typeSpecific.buffet?.cuisine_type || [];
    const updatedCuisines = isChecked 
      ? [...currentCuisines, cuisine]
      : currentCuisines.filter((c: string) => c !== cuisine);
    
    updateField('cuisine_type', updatedCuisines);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Utensils className="h-5 w-5 text-orange-600" />
        <h2 className="text-lg font-semibold text-gray-900">Buffet Ticket Details</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Meal Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Meal Type *
          </label>
          <select
            value={typeSpecific.buffet?.meal_type || ''}
            onChange={(e) => updateField('meal_type', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
          >
            <option value="">Select Meal Type</option>
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="all-day">All Day</option>
          </select>
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Duration (minutes) *
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              value={typeSpecific.buffet?.duration || ''}
              onChange={(e) => updateField('duration', parseInt(e.target.value) || 0)}
              required
              min="30"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="120"
            />
          </div>
        </div>

        {/* Seating Capacity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seating Capacity *
          </label>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              value={typeSpecific.buffet?.seating_capacity || ''}
              onChange={(e) => updateField('seating_capacity', parseInt(e.target.value) || 0)}
              required
              min="1"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
              placeholder="50"
            />
          </div>
        </div>

        {/* Restaurant Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Restaurant Name *
          </label>
          <input
            type="text"
            value={typeSpecific.buffet?.restaurant_name || ''}
            onChange={(e) => updateField('restaurant_name', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-orange-500"
            placeholder="Enter restaurant name"
          />
        </div>

        {/* Cuisine Types */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cuisine Types *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {cuisineTypes.map((cuisine) => (
              <div key={cuisine} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`cuisine-${cuisine}`}
                  checked={typeSpecific.buffet?.cuisine_type?.includes(cuisine) || false}
                  onChange={(e) => updateCuisineType(cuisine, e.target.checked)}
                  className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
                />
                <label htmlFor={`cuisine-${cuisine}`} className="text-sm text-gray-700">
                  {cuisine}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Vegetarian Options */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="vegetarian_options"
              checked={typeSpecific.buffet?.vegetarian_options || false}
              onChange={(e) => updateField('vegetarian_options', e.target.checked)}
              className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
            />
            <label htmlFor="vegetarian_options" className="text-sm font-medium text-gray-700">
              Vegetarian options available
            </label>
          </div>
        </div>

        {/* Vegan Options */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="vegan_options"
              checked={typeSpecific.buffet?.vegan_options || false}
              onChange={(e) => updateField('vegan_options', e.target.checked)}
              className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
            />
            <label htmlFor="vegan_options" className="text-sm font-medium text-gray-700">
              Vegan options available
            </label>
          </div>
        </div>

        {/* Halal Certified */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="halal_certified"
              checked={typeSpecific.buffet?.halal_certified || false}
              onChange={(e) => updateField('halal_certified', e.target.checked)}
              className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
            />
            <label htmlFor="halal_certified" className="text-sm font-medium text-gray-700">
              Halal certified
            </label>
          </div>
        </div>
      </div>
    </div>
  );
} 