'use client';

import { useState, useEffect, useRef } from 'react';
import { Save, X, MapPin, Search } from 'lucide-react';

interface Address {
  _id: string;
  addressLine1: string;
  addressLine2?: string;
  street?: string;
  nearestLandmark?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  addressType: string;
  isDefault: boolean;
  coordinates?: {
    type: string;
    coordinates: number[]; // [longitude, latitude] - requires geocoding service
  };
  label?: string;
  notes?: string;
  entityType: string;
  entityId: string;
}

interface AddressFormProps {
  address?: Partial<Address>;
  onSave: (addressData: Partial<Address>) => void;
  onCancel: () => void;
  saving: boolean;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

export default function AddressForm({ address, onSave, onCancel, saving }: AddressFormProps) {
  const [formData, setFormData] = useState<{
    addressLine1: string;
    addressLine2: string;
    nearestLandmark: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    addressType: string;
    label: string;
    notes: string;
    isDefault: boolean;
    coordinates?: {
      type: string;
      coordinates: number[];
    };
  }>({
    addressLine1: address?.addressLine1 || '',
    addressLine2: address?.addressLine2 || '',
    nearestLandmark: address?.nearestLandmark || '',
    city: address?.city || '',
    state: address?.state || '',
    country: address?.country || 'India',
    postalCode: address?.postalCode || '',
    addressType: address?.addressType || 'home',
    label: address?.label || '',
    notes: address?.notes || '',
    isDefault: address?.isDefault || false,
    // Only include coordinates if they have valid values
    ...(address?.coordinates?.coordinates && 
        address.coordinates.coordinates.length === 2 && 
        address.coordinates.coordinates[0] !== 0 && 
        address.coordinates.coordinates[1] !== 0 && {
      coordinates: {
        type: 'Point',
        coordinates: [
          address.coordinates.coordinates[0], // longitude
          address.coordinates.coordinates[1]  // latitude
        ]
      }
    })
  });

  const [showMap, setShowMap] = useState(false);
  const [mapError, setMapError] = useState('');
  const autocompleteRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const autocompleteInitializedRef = useRef<boolean>(false);

  // Initialize Google Maps Autocomplete
  useEffect(() => {
    const initializeGoogleMaps = () => {
      if (typeof window !== 'undefined' && window.google && window.google.maps && window.google.maps.places) {
        initializeAutocomplete();
      }
    };

    // Try to initialize immediately if Google Maps is already loaded
    initializeGoogleMaps();

    // Also try after a delay in case it's still loading
    const timer = setTimeout(initializeGoogleMaps, 1000);
    
    return () => clearTimeout(timer);
  }, []);

  const initializeAutocomplete = () => {
    if (!window.google || !window.google.maps || !window.google.maps.places || !autocompleteRef.current || autocompleteInitializedRef.current) {
      return;
    }

    autocompleteInitializedRef.current = true;
    const autocomplete = new window.google.maps.places.Autocomplete(autocompleteRef.current, {
      types: ['address'],
      componentRestrictions: { country: 'in' } // Restrict to India, can be made configurable
    });

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (!place.geometry || !place.geometry.location) {
        setMapError('No details available for input: ' + place.name);
        return;
      }

      const location = place.geometry.location;
      const lat = location.lat();
      const lng = location.lng();

      // Parse address components
      const addressComponents = place.address_components || [];
      let streetNumber = '';
      let route = '';
      let city = '';
      let state = '';
      let country = '';
      let postalCode = '';

      addressComponents.forEach((component: any) => {
        const types = component.types;
        if (types.includes('street_number')) {
          streetNumber = component.long_name;
        } else if (types.includes('route')) {
          route = component.long_name;
        } else if (types.includes('locality') || types.includes('administrative_area_level_2')) {
          city = component.long_name;
        } else if (types.includes('administrative_area_level_1')) {
          state = component.long_name;
        } else if (types.includes('country')) {
          country = component.long_name;
        } else if (types.includes('postal_code')) {
          postalCode = component.long_name;
        }
      });

      // Update form data with parsed address
      setFormData(prev => ({
        ...prev,
        addressLine1: streetNumber ? `${streetNumber} ${route}`.trim() : route || prev.addressLine1,
        city: city || prev.city,
        state: state || prev.state,
        country: country || prev.country,
        postalCode: postalCode || prev.postalCode,
        coordinates: {
          type: 'Point',
          coordinates: [lng, lat]
        }
      }));

      setMapError('');
    });
  };

  const initializeMap = () => {
    if (!window.google || !window.google.maps || !mapRef.current) {
      setMapError('Google Maps failed to load');
      return;
    }

    const defaultCenter = formData.coordinates?.coordinates ? 
      { lat: formData.coordinates.coordinates[1], lng: formData.coordinates.coordinates[0] } :
      { lat: 20.5937, lng: 78.9629 }; // Default to India center

    mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
      center: defaultCenter,
      zoom: 15,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false
    });

    // Add marker if coordinates exist
    if (formData.coordinates?.coordinates) {
      markerRef.current = new window.google.maps.Marker({
        position: defaultCenter,
        map: mapInstanceRef.current,
        draggable: true
      });

      const marker = markerRef.current;
      if (marker) {
        marker.addListener('dragend', () => {
          const position = marker.getPosition();
          if (position) {
            const lat = position.lat();
            const lng = position.lng();
            setFormData(prev => ({
              ...prev,
              coordinates: {
                type: 'Point',
                coordinates: [lng, lat]
              }
            }));
          }
        });
      }
    }

    // Add click listener to map
    const map = mapInstanceRef.current;
    if (map) {
      map.addListener('click', (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();

        // Remove existing marker
        if (markerRef.current) {
          markerRef.current.setMap(null);
        }

        // Add new marker
        markerRef.current = new window.google.maps.Marker({
          position: { lat, lng },
          map: mapInstanceRef.current,
          draggable: true
        });

        const newMarker = markerRef.current;
        if (newMarker) {
          newMarker.addListener('dragend', () => {
            const position = newMarker.getPosition();
            if (position) {
              const newLat = position.lat();
              const newLng = position.lng();
              setFormData(prev => ({
                ...prev,
                coordinates: {
                  type: 'Point',
                  coordinates: [newLng, newLat]
                }
              }));
            }
          });
        }

        // Update form data
        setFormData(prev => ({
          ...prev,
          coordinates: {
            type: 'Point',
            coordinates: [lng, lat]
          }
        }));
      }
      });
    }
  };

  const handleMapToggle = () => {
    setShowMap(!showMap);
    if (!showMap && !mapInstanceRef.current) {
      setTimeout(() => {
        initializeMap();
      }, 100);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clean up coordinates before submitting
    const submitData = { ...formData };
    
    // Completely remove coordinates if they are invalid, empty, or have zero values
    if (!submitData.coordinates || 
        !submitData.coordinates.coordinates || 
        !Array.isArray(submitData.coordinates.coordinates) ||
        submitData.coordinates.coordinates.length !== 2 ||
        submitData.coordinates.coordinates[0] === 0 ||
        submitData.coordinates.coordinates[1] === 0 ||
        isNaN(submitData.coordinates.coordinates[0]) ||
        isNaN(submitData.coordinates.coordinates[1]) ||
        submitData.coordinates.coordinates[0] === null ||
        submitData.coordinates.coordinates[1] === null ||
        submitData.coordinates.coordinates[0] === undefined ||
        submitData.coordinates.coordinates[1] === undefined) {
      delete submitData.coordinates;
    }
    
    onSave(submitData);
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white max-h-[90vh] overflow-y-auto">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {address?._id ? 'Edit Address' : 'Add New Address'}
            </h3>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Label (Optional)</label>
              <input
                type="text"
                value={formData.label}
                onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                placeholder="e.g., Home, Office, Warehouse"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Google Maps Location Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search Location (Optional)
                <span className="text-xs text-gray-500 ml-1">- Start typing to get suggestions</span>
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  ref={autocompleteRef}
                  type="text"
                  placeholder="Type address to search and auto-fill..."
                  onFocus={() => {
                    if (typeof window !== 'undefined' && window.google?.maps?.places && autocompleteRef.current) {
                      initializeAutocomplete();
                    }
                  }}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              {mapError && (
                <p className="text-red-500 text-xs mt-1">{mapError}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address Line 1 *</label>
              <input
                type="text"
                value={formData.addressLine1}
                onChange={(e) => setFormData({ ...formData, addressLine1: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address Line 2 (Optional)</label>
              <input
                type="text"
                value={formData.addressLine2}
                onChange={(e) => setFormData({ ...formData, addressLine2: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nearest Landmark (Optional)</label>
              <input
                type="text"
                value={formData.nearestLandmark}
                onChange={(e) => setFormData({ ...formData, nearestLandmark: e.target.value })}
                placeholder="e.g., Near Metro Station, Behind Mall"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Country *</label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code *</label>
                <input
                  type="text"
                  value={formData.postalCode}
                  onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address Type</label>
              <select
                value={formData.addressType}
                onChange={(e) => setFormData({ ...formData, addressType: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="home">Home</option>
                <option value="work">Work</option>
                <option value="billing">Billing</option>
                <option value="shipping">Shipping</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Any additional delivery instructions..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="isDefault" className="ml-2 block text-sm text-gray-900">
                Set as default address
              </label>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h4 className="text-sm font-medium text-gray-700">Geographic Coordinates (Optional)</h4>
                  <p className="text-xs text-gray-500">
                    Enter coordinates manually or use the map to set the location.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleMapToggle}
                  className="flex items-center space-x-2 px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  <MapPin className="h-4 w-4" />
                  <span>{showMap ? 'Hide Map' : 'Show Map'}</span>
                </button>
              </div>

              {/* Map Container */}
              {showMap && (
                <div className="mb-4">
                  <div 
                    ref={mapRef} 
                    className="w-full h-64 border border-gray-300 rounded-lg"
                    style={{ minHeight: '256px' }}
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Click on the map or drag the marker to set the exact location.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.coordinates?.coordinates?.[0] || ''}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      setFormData(prev => {
                        const lat = prev.coordinates?.coordinates?.[1] || 0;
                        const newCoordinates = {
                          type: 'Point' as const,
                          coordinates: [value || 0, lat]
                        };
                        
                        const updatedData = {
                          ...prev,
                          coordinates: (value !== 0 || lat !== 0) ? newCoordinates : undefined
                        };

                        // Update map marker if map is open and coordinates are valid
                        if (showMap && mapInstanceRef.current && value !== 0 && lat !== 0) {
                          setTimeout(() => {
                            if (mapInstanceRef.current) {
                              const newPosition = { lat, lng: value };
                              mapInstanceRef.current.setCenter(newPosition);
                              if (markerRef.current) {
                                markerRef.current.setPosition(newPosition);
                              }
                            }
                          }, 0);
                        }

                        return updatedData;
                      });
                    }}
                    placeholder="e.g., 78.9629"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    value={formData.coordinates?.coordinates?.[1] || ''}
                    onChange={(e) => {
                      const value = parseFloat(e.target.value);
                      setFormData(prev => {
                        const lng = prev.coordinates?.coordinates?.[0] || 0;
                        const newCoordinates = {
                          type: 'Point' as const,
                          coordinates: [lng, value || 0]
                        };
                        
                        const updatedData = {
                          ...prev,
                          coordinates: (lng !== 0 || value !== 0) ? newCoordinates : undefined
                        };

                        // Update map marker if map is open and coordinates are valid
                        if (showMap && mapInstanceRef.current && lng !== 0 && value !== 0) {
                          setTimeout(() => {
                            if (mapInstanceRef.current) {
                              const newPosition = { lat: value, lng };
                              mapInstanceRef.current.setCenter(newPosition);
                              if (markerRef.current) {
                                markerRef.current.setPosition(newPosition);
                              }
                            }
                          }, 0);
                        }

                        return updatedData;
                      });
                    }}
                    placeholder="e.g., 20.5937"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !formData.addressLine1 || !formData.city || !formData.state || !formData.postalCode}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Address</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
} 