'use client';

import { Store, Film, Hotel, Utensils, Calendar, Wrench } from 'lucide-react';

interface ProductTypeSelectorProps {
  productType: string;
  onTypeChange: (type: string) => void;
  disabled?: boolean;
}

const productTypes = [
  {
    id: 'retail',
    name: 'Retail Product',
    description: 'Physical products like electronics, clothing, etc.',
    icon: Store,
    color: 'blue'
  },
  {
    id: 'movie_ticket',
    name: 'Movie Ticket',
    description: 'Cinema tickets and movie bookings',
    icon: Film,
    color: 'purple'
  },
  {
    id: 'hotel_booking',
    name: 'Hotel Booking',
    description: 'Hotel rooms and accommodation',
    icon: Hotel,
    color: 'green'
  },
  {
    id: 'buffet_ticket',
    name: 'Buffet Ticket',
    description: 'Restaurant buffet and dining tickets',
    icon: Utensils,
    color: 'orange'
  },
  {
    id: 'event_ticket',
    name: 'Event Ticket',
    description: 'Concert, sports, and event tickets',
    icon: Calendar,
    color: 'red'
  },
  {
    id: 'service',
    name: 'Service',
    description: 'Professional services and consultations',
    icon: Wrench,
    color: 'indigo'
  }
];

export default function ProductTypeSelector({ productType, onTypeChange, disabled = false }: ProductTypeSelectorProps) {
  const getColorClasses = (color: string, isSelected: boolean) => {
    const colorMap = {
      blue: isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300',
      purple: isSelected ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300',
      green: isSelected ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300',
      orange: isSelected ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-300',
      red: isSelected ? 'border-red-500 bg-red-50' : 'border-gray-200 hover:border-red-300',
      indigo: isSelected ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  const getIconColor = (color: string, isSelected: boolean) => {
    const colorMap = {
      blue: isSelected ? 'text-blue-600' : 'text-gray-400',
      purple: isSelected ? 'text-purple-600' : 'text-gray-400',
      green: isSelected ? 'text-green-600' : 'text-gray-400',
      orange: isSelected ? 'text-orange-600' : 'text-gray-400',
      red: isSelected ? 'text-red-600' : 'text-gray-400',
      indigo: isSelected ? 'text-indigo-600' : 'text-gray-400'
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Product Type</h2>
        <p className="text-sm text-gray-600">
          {disabled ? 'Product type cannot be changed for existing products' : 'Select the type of product you want to create'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {productTypes.map((type) => {
          const Icon = type.icon;
          const isSelected = productType === type.id;
          
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => !disabled && onTypeChange(type.id)}
              disabled={disabled}
              className={`p-4 border-2 rounded-lg text-left transition-all duration-200 ${
                disabled 
                  ? 'opacity-50 cursor-not-allowed border-gray-200 bg-gray-50' 
                  : getColorClasses(type.color, isSelected)
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${getIconColor(type.color, isSelected)}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{type.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{type.description}</p>
                </div>
                {isSelected && (
                  <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
} 