'use client';

import { useState, useEffect } from 'react';
import { Search, Plus, Check, ChevronDown } from 'lucide-react';
import { API_CONFIG } from '@/config/api';

interface Brand {
  _id: string;
  name: string;
  slug: string;
  logo_url?: string;
  is_active?: boolean;
  status?: 'auto-approved' | 'verified' | 'unverified' | 'rejected';
}

interface BrandSelectorProps {
  selectedBrand: string;
  onBrandChange: (brandId: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  allowCustom?: boolean; // Allow entering custom brand names
  onCustomBrandChange?: (brandName: string) => void; // For custom brand names
  customBrandValue?: string; // Current custom brand value
}

export default function BrandSelector({
  selectedBrand,
  onBrandChange,
  placeholder = "Select or search brands...",
  className = "",
  disabled = false,
  allowCustom = true,
  onCustomBrandChange,
  customBrandValue = ""
}: BrandSelectorProps) {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrandName, setSelectedBrandName] = useState('');
  const [isCustomBrand, setIsCustomBrand] = useState(false);

  // Fetch brands on component mount
  useEffect(() => {
    fetchBrands();
  }, []);

  // Update selected brand name when selectedBrand changes
  useEffect(() => {
    if (selectedBrand && brands.length > 0) {
      const brand = brands.find(b => b._id === selectedBrand);
      if (brand) {
        setSelectedBrandName(brand.name);
        setIsCustomBrand(false);
      }
    } else if (customBrandValue) {
      setSelectedBrandName(customBrandValue);
      setIsCustomBrand(true);
    } else {
      setSelectedBrandName('');
      setIsCustomBrand(false);
    }
  }, [selectedBrand, brands, customBrandValue]);

  const fetchBrands = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('admin_token');
      
      // Use the vendor-specific endpoint that includes _id field
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}${API_CONFIG.ENDPOINTS.RETAIL.VENDOR_BRANDS}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setBrands(data.data || []);
      } else {
        console.error('Failed to fetch brands:', response.status);
        // Fallback to public endpoint if vendor endpoint fails
        const fallbackResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/brands/get-all`
        );
        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          setBrands(fallbackData.data || []);
        }
      }
    } catch (error) {
      console.error('Error fetching brands:', error);
      // Fallback to public endpoint if vendor endpoint fails
      try {
        const fallbackResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/brands/get-all`
        );
        if (fallbackResponse.ok) {
          const fallbackData = await fallbackResponse.json();
          setBrands(fallbackData.data || []);
        }
      } catch (fallbackError) {
        console.error('Fallback fetch also failed:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  const filteredBrands = brands.filter(brand =>
    brand.name.toLowerCase().includes(searchTerm.toLowerCase())
    // Note: Public endpoint only returns active brands, so no need to filter by is_active or status
  );

  const handleBrandSelect = (brand: Brand) => {
    onBrandChange(brand._id);
    setSelectedBrandName(brand.name);
    setIsCustomBrand(false);
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleCustomBrandToggle = () => {
    if (!isCustomBrand) {
      // Switch to custom brand mode
      onBrandChange(''); // Clear selected brand
      setIsCustomBrand(true);
      if (onCustomBrandChange) {
        onCustomBrandChange(selectedBrandName);
      }
    } else {
      // Switch back to brand selection mode
      setIsCustomBrand(false);
      if (onCustomBrandChange) {
        onCustomBrandChange('');
      }
    }
  };

  const handleCustomBrandInput = (value: string) => {
    setSelectedBrandName(value);
    if (onCustomBrandChange) {
      onCustomBrandChange(value);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        {isCustomBrand ? (
          <div className="flex items-center">
            <input
              type="text"
              value={customBrandValue}
              onChange={(e) => handleCustomBrandInput(e.target.value)}
              placeholder="Enter custom brand name"
              disabled={disabled}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {allowCustom && (
              <button
                type="button"
                onClick={handleCustomBrandToggle}
                disabled={disabled}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                title="Switch to brand list"
              >
                <ChevronDown className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
            <button
              type="button"
              onClick={() => !disabled && setIsOpen(!isOpen)}
              disabled={disabled}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 text-left focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <span className={selectedBrandName ? 'text-gray-900' : 'text-gray-500'}>
                {selectedBrandName || placeholder}
              </span>
            </button>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
        )}
      </div>

      {/* Custom brand toggle button */}
      {allowCustom && !isCustomBrand && (
        <button
          type="button"
          onClick={handleCustomBrandToggle}
          disabled={disabled}
          className="mt-1 text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
        >
          <Plus className="h-3 w-3" />
          Add custom brand
        </button>
      )}

      {/* Dropdown */}
      {isOpen && !isCustomBrand && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-hidden">
          {/* Search input */}
          <div className="p-2 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search brands..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Brand list */}
          <div className="max-h-48 overflow-y-auto">
            {loading ? (
              <div className="p-3 text-center text-gray-500 text-sm">
                Loading brands...
              </div>
            ) : filteredBrands.length > 0 ? (
              filteredBrands.map((brand) => (
                <button
                  key={brand._id}
                  type="button"
                  onClick={() => handleBrandSelect(brand)}
                  className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    {brand.logo_url && (
                      <img
                        src={brand.logo_url}
                        alt={brand.name}
                        className="h-5 w-5 object-contain"
                      />
                    )}
                    <span className="text-sm text-gray-900">{brand.name}</span>
                  </div>
                  {selectedBrand === brand._id && (
                    <Check className="h-4 w-4 text-blue-600" />
                  )}
                </button>
              ))
            ) : (
              <div className="p-3 text-center text-gray-500 text-sm">
                {searchTerm ? 'No brands found matching your search.' : 'No brands available.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
