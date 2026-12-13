'use client';

import { useState, useEffect } from 'react';
import { Search, Check, ChevronDown, User, Building2, Shield } from 'lucide-react';
import { API_CONFIG } from '@/config/api';

interface Recipient {
  _id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  store_name?: string;
  vendor_id?: string;
  customer_id?: string;
  admin_id?: string;
  type: 'customer' | 'seller' | 'admin';
}

interface RecipientSelectorProps {
  selectedRecipient: string;
  onRecipientChange: (recipientId: string) => void;
  recipientType: 'customer' | 'seller' | 'admin';
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export default function RecipientSelector({
  selectedRecipient,
  onRecipientChange,
  recipientType,
  placeholder = "Select or search recipient...",
  className = "",
  disabled = false,
}: RecipientSelectorProps) {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRecipientName, setSelectedRecipientName] = useState('');

  // Fetch recipients based on type
  useEffect(() => {
    if (recipientType) {
      fetchRecipients();
    }
  }, [recipientType]);

  // Also fetch recipients when component mounts if recipientType is already set
  useEffect(() => {
    if (recipientType && recipients.length === 0) {
      fetchRecipients();
    }
  }, []);

  // Update selected recipient name when selectedRecipient changes
  useEffect(() => {
    if (selectedRecipient && recipients.length > 0) {
      const recipient = recipients.find(r => r._id === selectedRecipient);
      if (recipient) {
        setSelectedRecipientName(getRecipientDisplayName(recipient));
      }
    } else {
      setSelectedRecipientName('');
    }
  }, [selectedRecipient, recipients]);

  const getRecipientDisplayName = (recipient: Recipient): string => {
    switch (recipientType) {
      case 'customer':
        return `${recipient.firstName || ''} ${recipient.lastName || ''}`.trim() || recipient.email || 'Unknown Customer';
      case 'seller':
        return recipient.store_name || recipient.email || 'Unknown Seller';
      case 'admin':
        return recipient.name || recipient.email || 'Unknown Admin';
      default:
        return recipient.email || 'Unknown';
    }
  };

  const getRecipientIcon = (type: string) => {
    switch (type) {
      case 'customer':
        return <User className="h-4 w-4 text-blue-500" />;
      case 'seller':
        return <Building2 className="h-4 w-4 text-green-500" />;
      case 'admin':
        return <Shield className="h-4 w-4 text-purple-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const fetchRecipients = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('admin_token');
      
      let endpoint = '';
      let queryParams = new URLSearchParams({
        limit: '500', // Get more results to ensure all vendor stores are loaded
        ...(searchTerm && { search: searchTerm })
      });

      switch (recipientType) {
        case 'customer':
          endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.CUSTOMERS}?${queryParams}`;
          break;
        case 'seller':
          // Try admin endpoint first, then fallback to public endpoint
          endpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VENDOR_STORES_ADMIN}?${queryParams}`;
          break;
        case 'admin':
          // For admins, we might need a different endpoint or use a mock list
          // Since there's no specific admin endpoint, we'll create a mock list
          setRecipients([
            { _id: 'admin-1', name: 'Super Admin', email: 'admin@lastminutedeal.com', type: 'admin' },
            { _id: 'admin-2', name: 'Support Admin', email: 'support@lastminutedeal.com', type: 'admin' },
          ]);
          setLoading(false);
          return;
        default:
          setRecipients([]);
          setLoading(false);
          return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}${endpoint}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        
        // Handle different response structures
        let recipientsData: Recipient[] = [];
        
        if (data.data) {
          if (Array.isArray(data.data)) {
            // Direct array response
            recipientsData = data.data.map((item: any) => ({
              _id: item._id || item.customer_id || item.vendor_id,
              name: item.name,
              firstName: item.firstName,
              lastName: item.lastName,
              email: item.email,
              store_name: item.store_name,
              vendor_id: item.vendor_id,
              customer_id: item.customer_id,
              admin_id: item.admin_id,
              type: recipientType,
            }));
          } else if (data.data.vendors && Array.isArray(data.data.vendors)) {
            // Handle vendor stores response structure
            recipientsData = data.data.vendors.map((item: any) => ({
              _id: item._id || item.vendor_id,
              name: item.name,
              firstName: item.firstName,
              lastName: item.lastName,
              email: item.email,
              store_name: item.store_name,
              vendor_id: item.vendor_id,
              customer_id: item.customer_id,
              admin_id: item.admin_id,
              type: recipientType,
            }));
          } else if (data.data.stores && Array.isArray(data.data.stores)) {
            // Alternative vendor stores structure
            recipientsData = data.data.stores.map((item: any) => ({
              _id: item._id || item.vendor_id,
              name: item.name,
              firstName: item.firstName,
              lastName: item.lastName,
              email: item.email,
              store_name: item.store_name,
              vendor_id: item.vendor_id,
              customer_id: item.customer_id,
              admin_id: item.admin_id,
              type: recipientType,
            }));
          }
        }
        
        setRecipients(recipientsData);
        
        // Debug log for sellers
        if (recipientType === 'seller') {
          console.log(`Fetched ${recipientsData.length} seller/vendor stores:`, recipientsData);
        }
      } else {
        console.error('Failed to fetch recipients:', response.status);
        
        // If admin endpoint fails for sellers, try public endpoint as fallback
        if (recipientType === 'seller') {
          try {
            const fallbackEndpoint = `${API_CONFIG.ENDPOINTS.RETAIL.VENDOR_STORES}?${queryParams}`;
            const fallbackResponse = await fetch(
              `${process.env.NEXT_PUBLIC_API_BASE_URL}${fallbackEndpoint}`,
              {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
              }
            );
            
            if (fallbackResponse.ok) {
              const fallbackData = await fallbackResponse.json();
              if (fallbackData.data && Array.isArray(fallbackData.data)) {
                const fallbackRecipients = fallbackData.data.map((item: any) => ({
                  _id: item._id || item.vendor_id,
                  name: item.name,
                  firstName: item.firstName,
                  lastName: item.lastName,
                  email: item.email,
                  store_name: item.store_name,
                  vendor_id: item.vendor_id,
                  customer_id: item.customer_id,
                  admin_id: item.admin_id,
                  type: recipientType,
                }));
                setRecipients(fallbackRecipients);
                console.log(`Fallback: Fetched ${fallbackRecipients.length} seller/vendor stores from public endpoint:`, fallbackRecipients);
                return;
              }
            }
          } catch (fallbackError) {
            console.error('Fallback fetch also failed:', fallbackError);
          }
        }
        
        setRecipients([]);
      }
    } catch (error) {
      console.error('Error fetching recipients:', error);
      setRecipients([]);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== '') {
        fetchRecipients();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const filteredRecipients = recipients.filter(recipient => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    const name = getRecipientDisplayName(recipient).toLowerCase();
    const email = recipient.email?.toLowerCase() || '';
    
    return name.includes(searchLower) || email.includes(searchLower);
  });

  const handleRecipientSelect = (recipient: Recipient) => {
    onRecipientChange(recipient._id);
    setSelectedRecipientName(getRecipientDisplayName(recipient));
    setIsOpen(false);
    setSearchTerm('');
  };

  const handleClearSelection = () => {
    onRecipientChange('');
    setSelectedRecipientName('');
    setSearchTerm('');
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(!isOpen)}
          disabled={disabled}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 text-left focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <span className={selectedRecipientName ? 'text-gray-900' : 'text-gray-500'}>
            {selectedRecipientName || placeholder}
          </span>
        </button>
        <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        
        {selectedRecipient && (
          <button
            type="button"
            onClick={handleClearSelection}
            disabled={disabled}
            className="absolute right-8 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        )}
      </div>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-hidden">
          {/* Search input */}
          <div className="p-2 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Search ${recipientType}s...`}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Recipients list */}
          <div className="max-h-48 overflow-y-auto">
            {loading ? (
              <div className="p-3 text-center text-gray-500 text-sm">
                Loading {recipientType}s...
              </div>
            ) : filteredRecipients.length > 0 ? (
              filteredRecipients.map((recipient) => (
                <button
                  key={recipient._id}
                  type="button"
                  onClick={() => handleRecipientSelect(recipient)}
                  className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    {getRecipientIcon(recipientType)}
                    <div className="flex flex-col">
                      <span className="text-sm text-gray-900">
                        {getRecipientDisplayName(recipient)}
                      </span>
                      {recipient.email && (
                        <span className="text-xs text-gray-500">
                          {recipient.email}
                        </span>
                      )}
                    </div>
                  </div>
                  {selectedRecipient === recipient._id && (
                    <Check className="h-4 w-4 text-blue-600" />
                  )}
                </button>
              ))
            ) : (
              <div className="p-3 text-center text-gray-500 text-sm">
                {searchTerm ? `No ${recipientType}s found matching your search.` : `No ${recipientType}s available.`}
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
