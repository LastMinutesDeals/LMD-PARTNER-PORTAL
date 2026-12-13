'use client';

import { useState } from 'react';
import { Bed, Users, Square, Plus, Trash2, Edit3, Save, X, Calendar } from 'lucide-react';
import RichTextEditor from './RichTextEditor';
import HotelAvailabilityCalendar from './HotelAvailabilityCalendar';

interface AvailabilityEntry {
  date: string;
  price_per_night: number;
  available_rooms: number;
  is_available: boolean;
}

interface HotelVariant {
  id: string;
  name: string;
  description: string;
  base_price_per_night: number;
  max_occupancy: number;
  bed_type: string;
  area_sq_ft: number;
  room_amenities: string[];
  images: Array<{ url: string; is_primary: boolean }>;
  is_active: boolean;
  availability_calendar: AvailabilityEntry[];
}

interface HotelVariantManagerProps {
  variants: HotelVariant[];
  onVariantsChange: (variants: HotelVariant[]) => void;
}

export default function HotelVariantManager({ 
  variants, 
  onVariantsChange 
}: HotelVariantManagerProps) {
  const [isAddingVariant, setIsAddingVariant] = useState(false);
  const [editingVariant, setEditingVariant] = useState<string | null>(null);
  const [expandedVariant, setExpandedVariant] = useState<string | null>(null);
  const [newVariant, setNewVariant] = useState<Partial<HotelVariant>>({
    name: '',
    description: '',
    base_price_per_night: 0,
    max_occupancy: 1,
    bed_type: 'single',
    area_sq_ft: 0,
    room_amenities: [],
    images: [],
    is_active: true,
    availability_calendar: []
  });

  const bedTypes = [
    { value: 'single', label: 'Single Bed' },
    { value: 'double', label: 'Double Bed' },
    { value: 'queen', label: 'Queen Bed' },
    { value: 'king', label: 'King Bed' },
    { value: 'twin', label: 'Twin Beds' },
    { value: 'suite', label: 'Suite' }
  ];

  const commonAmenities = [
    'Air Conditioning', 'WiFi', 'TV', 'Mini Fridge', 'Coffee Maker',
    'Balcony', 'Ocean View', 'Mountain View', 'City View', 'Garden View',
    'Private Bathroom', 'Shower', 'Bathtub', 'Hair Dryer', 'Towels',
    'Daily Housekeeping', 'Room Service', 'Safe', 'Desk', 'Wardrobe'
  ];

  const handleAddVariant = () => {
    if (!newVariant.name || !newVariant.description || newVariant.base_price_per_night <= 0) {
      alert('Please fill in all required fields');
      return;
    }

    const variant: HotelVariant = {
      id: Date.now().toString(),
      name: newVariant.name!,
      description: newVariant.description!,
      base_price_per_night: newVariant.base_price_per_night!,
      max_occupancy: newVariant.max_occupancy!,
      bed_type: newVariant.bed_type!,
      area_sq_ft: newVariant.area_sq_ft!,
      room_amenities: newVariant.room_amenities || [],
      images: newVariant.images || [],
      is_active: newVariant.is_active!,
      availability_calendar: newVariant.availability_calendar || []
    };

    onVariantsChange([...variants, variant]);
    setIsAddingVariant(false);
    resetNewVariant();
  };

  const handleUpdateVariant = (id: string) => {
    const updatedVariants = variants.map(variant => 
      variant.id === id ? { ...variant, ...newVariant } : variant
    );
    onVariantsChange(updatedVariants);
    setEditingVariant(null);
    resetNewVariant();
  };

  const handleDeleteVariant = (id: string) => {
    if (confirm('Are you sure you want to delete this room variant?')) {
      const updatedVariants = variants.filter(variant => variant.id !== id);
      onVariantsChange(updatedVariants);
    }
  };

  const startEditing = (variant: HotelVariant) => {
    setEditingVariant(variant.id);
    setNewVariant({
      name: variant.name,
      description: variant.description,
      base_price_per_night: variant.base_price_per_night,
      max_occupancy: variant.max_occupancy,
      bed_type: variant.bed_type,
      area_sq_ft: variant.area_sq_ft,
      room_amenities: variant.room_amenities,
      images: variant.images,
      is_active: variant.is_active,
      availability_calendar: variant.availability_calendar
    });
  };

  const cancelEditing = () => {
    setEditingVariant(null);
    resetNewVariant();
  };

  const resetNewVariant = () => {
    setNewVariant({
      name: '',
      description: '',
      base_price_per_night: 0,
      max_occupancy: 1,
      bed_type: 'single',
      area_sq_ft: 0,
      room_amenities: [],
      images: [],
      is_active: true,
      availability_calendar: []
    });
  };

  const toggleAmenity = (amenity: string) => {
    const currentAmenities = newVariant.room_amenities || [];
    const updatedAmenities = currentAmenities.includes(amenity)
      ? currentAmenities.filter(a => a !== amenity)
      : [...currentAmenities, amenity];
    
    setNewVariant({
      ...newVariant,
      room_amenities: updatedAmenities
    });
  };

  const addImage = () => {
    const url = prompt('Enter image URL:');
    if (url) {
      const newImage = { url, is_primary: newVariant.images?.length === 0 };
      setNewVariant({
        ...newVariant,
        images: [...(newVariant.images || []), newImage]
      });
    }
  };

  const removeImage = (index: number) => {
    const updatedImages = newVariant.images?.filter((_, i) => i !== index) || [];
    setNewVariant({
      ...newVariant,
      images: updatedImages
    });
  };

  const setPrimaryImage = (index: number) => {
    const updatedImages = newVariant.images?.map((img, i) => ({
      ...img,
      is_primary: i === index
    })) || [];
    setNewVariant({
      ...newVariant,
      images: updatedImages
    });
  };

  const updateVariantAvailability = (variantId: string, availability: AvailabilityEntry[]) => {
    const updatedVariants = variants.map(variant => 
      variant.id === variantId 
        ? { ...variant, availability_calendar: availability }
        : variant
    );
    onVariantsChange(updatedVariants);
  };

  const toggleVariantExpansion = (variantId: string) => {
    setExpandedVariant(expandedVariant === variantId ? null : variantId);
  };

  return (
    <div className="space-y-6">
      {/* Add New Variant Button */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Room Variants</h3>
        <button
          onClick={() => setIsAddingVariant(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Plus className="h-4 w-4" />
          Add Room Variant
        </button>
      </div>

      {/* Add New Variant Form */}
      {isAddingVariant && (
        <div className="bg-gray-50 rounded-lg p-6 border">
          <div className="flex justify-between items-center mb-4">
            <h4 className="text-lg font-medium">Add New Room Variant</h4>
            <button
              onClick={() => {
                setIsAddingVariant(false);
                resetNewVariant();
              }}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Basic Info */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Room Name *
              </label>
              <input
                type="text"
                value={newVariant.name || ''}
                onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., Deluxe Room - King Bed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bed Type *
              </label>
              <select
                value={newVariant.bed_type || 'single'}
                onChange={(e) => setNewVariant({ ...newVariant, bed_type: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {bedTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Base Price per Night (₹) *
              </label>
              <input
                type="number"
                value={newVariant.base_price_per_night || 0}
                onChange={(e) => setNewVariant({ ...newVariant, base_price_per_night: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Occupancy *
              </label>
              <input
                type="number"
                value={newVariant.max_occupancy || 1}
                onChange={(e) => setNewVariant({ ...newVariant, max_occupancy: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                min="1"
                max="50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Area (sq ft)
              </label>
              <input
                type="number"
                value={newVariant.area_sq_ft || 0}
                onChange={(e) => setNewVariant({ ...newVariant, area_sq_ft: Number(e.target.value) })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={newVariant.is_active ? 'active' : 'inactive'}
                onChange={(e) => setNewVariant({ ...newVariant, is_active: e.target.value === 'active' })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Description *
            </label>
            <RichTextEditor
              value={newVariant.description || ''}
              onChange={(value) => setNewVariant({ ...newVariant, description: value })}
            />
          </div>

          {/* Room Amenities */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Amenities
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {commonAmenities.map(amenity => (
                <label key={amenity} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newVariant.room_amenities?.includes(amenity) || false}
                    onChange={(e) => toggleAmenity(amenity)}
                    className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm text-gray-700">{amenity}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Images */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Images
            </label>
            <button
              type="button"
              onClick={addImage}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Add Image URL
            </button>
            {newVariant.images && newVariant.images.length > 0 && (
              <div className="mt-2 space-y-2">
                {newVariant.images.map((image, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={image.url}
                      onChange={(e) => {
                        const updatedImages = [...newVariant.images!];
                        updatedImages[index].url = e.target.value;
                        setNewVariant({ ...newVariant, images: updatedImages });
                      }}
                      className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setPrimaryImage(index)}
                      className={`px-2 py-1 text-xs rounded ${
                        image.is_primary 
                          ? 'bg-green-600 text-white' 
                          : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {image.is_primary ? 'Primary' : 'Set Primary'}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() => {
                setIsAddingVariant(false);
                resetNewVariant();
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleAddVariant}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Add Variant
            </button>
          </div>
        </div>
      )}

      {/* Existing Variants */}
      <div className="space-y-4">
        {variants.map(variant => (
          <div key={variant.id} className="border rounded-lg overflow-hidden">
            {/* Variant Header */}
            <div className="bg-gray-50 px-4 py-3 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Bed className="h-5 w-5 text-green-600" />
                <div>
                  <h4 className="font-medium text-gray-900">{variant.name}</h4>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      Max {variant.max_occupancy} guests
                    </span>
                    <span className="flex items-center gap-1">
                      <Square className="h-4 w-4" />
                      {variant.area_sq_ft} sq ft
                    </span>
                    <span className="flex items-center gap-1">
                      ₹{variant.base_price_per_night}/night
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleVariantExpansion(variant.id)}
                  className="flex items-center gap-1 px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                >
                  <Calendar className="h-4 w-4" />
                  {expandedVariant === variant.id ? 'Hide Calendar' : 'Show Calendar'}
                </button>
                
                {editingVariant === variant.id ? (
                  <>
                    <button
                      onClick={() => handleUpdateVariant(variant.id)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <Save className="h-4 w-4" />
                    </button>
                    <button
                      onClick={cancelEditing}
                      className="text-gray-600 hover:text-gray-800"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEditing(variant)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteVariant(variant.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Variant Details & Calendar */}
            {expandedVariant === variant.id && (
              <div className="p-4 border-t">
                {/* Availability Calendar for this specific variant */}
                <div className="mb-6">
                  <h5 className="text-md font-medium text-gray-900 mb-3">
                    Availability Calendar - {variant.name}
                  </h5>
                  <HotelAvailabilityCalendar
                    availability={variant.availability_calendar}
                    onAvailabilityChange={(newAvailability) => 
                      updateVariantAvailability(variant.id, newAvailability)
                    }
                  />
                </div>

                {/* Variant Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h6 className="font-medium text-gray-900 mb-2">Room Description</h6>
                    <div 
                      className="text-sm text-gray-600 prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: variant.description }}
                    />
                  </div>
                  
                  <div>
                    <h6 className="font-medium text-gray-900 mb-2">Room Amenities</h6>
                    <div className="flex flex-wrap gap-2">
                      {variant.room_amenities.map(amenity => (
                        <span
                          key={amenity}
                          className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                        >
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Room Images */}
                {variant.images && variant.images.length > 0 && (
                  <div className="mt-4">
                    <h6 className="font-medium text-gray-900 mb-2">Room Images</h6>
                    <div className="flex gap-2 overflow-x-auto">
                      {variant.images.map((image, index) => (
                        <div key={index} className="relative">
                          <img
                            src={image.url}
                            alt={`${variant.name} - Image ${index + 1}`}
                            className="w-20 h-20 object-cover rounded border"
                          />
                          {image.is_primary && (
                            <span className="absolute top-0 right-0 bg-green-600 text-white text-xs px-1 rounded">
                              Primary
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {variants.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <Bed className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No room variants added yet.</p>
          <p className="text-sm">Add your first room variant to get started.</p>
        </div>
      )}
    </div>
  );
} 