'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Store,
  MapPin,
  FileText,
  Save,
  Edit,
  Camera,
  Upload,
  Eye,
  EyeOff,
  Phone,
  Mail,
  Globe,
  Building,
  CreditCard,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  RefreshCw,
  Plus,
  Trash2
} from 'lucide-react';
import AddressForm from './components/AddressForm';

interface Customer {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  userName: string;
  profileImage: string;
  dateOfBirth: string;
  addresses: Array<{
    _id: string;
    type: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    isDefault: boolean;
  }>;
  role: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

interface VendorStore {
  _id: string;
  vendor_id: string;
  owner_id: string;
  username: string;
  email: string;
  mobile: string;
  categories: string[];
  store_name: string;
  store_url: string;
  city: string;
  tax_name: string;
  tax_number: string;
  pan_number: string;
  commission: number;
  minimum_payout_amount: number;
  national_identity_card: string;
  address_proof: string;
  tax_document: string;
  images: {
    logo: string;
    banner: string;
    carousel: string[];
    gallery: string[];
  };
  store_description: string;
  address: string;
  pincode: string;
  business_hours: string;
  status: string;
  rating: number;
  is_verified: boolean;
  verification_date: string;
  verified_by: string;
  onboarding_step: string;
  createdAt: string;
  updatedAt: string;
}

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
    coordinates: number[];
  };
  label?: string;
  notes?: string;
  entityType: string;
  entityId: string;
}

interface Document {
  _id: string;
  entity_type: string;
  entity_id: string;
  document_type: string;
  file_name: string;
  file_type: string;
  file_size: number;
  s3_key: string;
  s3_url: string;
  status: 'pending' | 'approved' | 'rejected';
  description?: string;
  metadata?: any;
  verified_by?: string;
  verified_at?: string;
  rejection_reason?: string;
  createdAt: string;
  updatedAt: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [vendorStore, setVendorStore] = useState<VendorStore | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);

  const [showPassword, setShowPassword] = useState(false);
  const [editingAddress, setEditingAddress] = useState<string | null>(null);
  const [newAddress, setNewAddress] = useState<Partial<Address>>({});

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    userName: '',
    dateOfBirth: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [storeForm, setStoreForm] = useState({
    store_name: '',
    store_url: '',
    store_description: '',
    categories: [] as string[],
    city: '',
    address: '',
    pincode: '',
    business_hours: '',
    tax_name: '',
    tax_number: '',
    pan_number: '',
    commission: 0,
    minimum_payout_amount: 1000
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');

      const customerResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/auth/customer/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (customerResponse.ok) {
        const customerData = await customerResponse.json();
        setCustomer(customerData.data);
        setProfileForm({
          firstName: customerData.data.firstName || '',
          lastName: customerData.data.lastName || '',
          email: customerData.data.email || '',
          phone: customerData.data.phone || '',
          userName: customerData.data.userName || '',
          dateOfBirth: customerData.data.dateOfBirth ? new Date(customerData.data.dateOfBirth).toISOString().split('T')[0] : '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      }

      const vendorResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/vendor/profile`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (vendorResponse.ok) {
        const vendorData = await vendorResponse.json();
        setVendorStore(vendorData.data);
        setStoreForm({
          store_name: vendorData.data.store_name || '',
          store_url: vendorData.data.store_url || '',
          store_description: vendorData.data.store_description || '',
          categories: vendorData.data.categories || [],
          city: vendorData.data.city || '',
          address: vendorData.data.address || '',
          pincode: vendorData.data.pincode || '',
          business_hours: vendorData.data.business_hours || '',
          tax_name: vendorData.data.tax_name || '',
          tax_number: vendorData.data.tax_number || '',
          pan_number: vendorData.data.pan_number || '',
          commission: vendorData.data.commission || 0,
          minimum_payout_amount: vendorData.data.minimum_payout_amount || 1000
        });
      }

      const addressesResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/addresses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (addressesResponse.ok) {
        const addressesData = await addressesResponse.json();
        setAddresses(addressesData.data || []);
      }

      if (vendorStore?.vendor_id) {
        const documentsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/documents?entity_type=SELLER&entity_id=${vendorStore.vendor_id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (documentsResponse.ok) {
          const documentsData = await documentsResponse.json();
          setDocuments(documentsData.data?.documents || []);
        }
      }

    } catch (err: any) {
      setError('Failed to load user data');
      console.error('Error fetching user data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/auth/customer/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          firstName: profileForm.firstName,
          lastName: profileForm.lastName,
          phone: profileForm.phone,
          dateOfBirth: profileForm.dateOfBirth,
          ...(profileForm.newPassword && {
            currentPassword: profileForm.currentPassword,
            newPassword: profileForm.newPassword
          })
        })
      });

      if (response.ok) {
        setSuccess('Profile updated successfully!');
        await fetchUserData();
        setProfileForm(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to update profile');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStoreUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/retail/vendor/profile`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(storeForm)
      });

      if (response.ok) {
        setSuccess('Store details updated successfully!');
        await fetchUserData();
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to update store details');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddressSave = async (addressData: Partial<Address>) => {
    setSaving(true);
    try {
      const token = localStorage.getItem('admin_token');
      const cleanAddressData = { ...addressData };

      if (!cleanAddressData.coordinates ||
        !cleanAddressData.coordinates.coordinates ||
        !Array.isArray(cleanAddressData.coordinates.coordinates) ||
        cleanAddressData.coordinates.coordinates.length !== 2 ||
        cleanAddressData.coordinates.coordinates[0] === 0 ||
        cleanAddressData.coordinates.coordinates[1] === 0 ||
        isNaN(cleanAddressData.coordinates.coordinates[0]) ||
        isNaN(cleanAddressData.coordinates.coordinates[1]) ||
        cleanAddressData.coordinates.coordinates[0] === null ||
        cleanAddressData.coordinates.coordinates[1] === null ||
        cleanAddressData.coordinates.coordinates[0] === undefined ||
        cleanAddressData.coordinates.coordinates[1] === undefined) {
        delete cleanAddressData.coordinates;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/addresses`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...cleanAddressData,
          entityType: 'customer',
          entityId: customer?._id
        })
      });

      if (response.ok) {
        setSuccess('Address saved successfully!');
        await fetchUserData();
        setEditingAddress(null);
        setNewAddress({});
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to save address');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddressDelete = async (addressId: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;

    setSaving(true);
    try {
      const token = localStorage.getItem('admin_token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/lmd/api/v1/addresses/${addressId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setSuccess('Address deleted successfully!');
        await fetchUserData();
      } else {
        const data = await response.json();
        throw new Error(data.message || 'Failed to delete address');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your account, store, and preferences</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 text-sm">
          {success}
        </div>
      )}

      {/* Tab Navigation - Fixed Overflow for Mobile Swiping */}
      <div className="border-b border-gray-200 mb-8 overflow-x-auto scrollbar-hide">
        <nav className="-mb-px flex space-x-4 sm:space-x-8 min-w-max">
          {[
            { id: 'profile', name: 'Profile', icon: User },
            { id: 'store', name: 'Store', icon: Store },
            { id: 'addresses', name: 'Addresses', icon: MapPin },
            { id: 'documents', name: 'Documents', icon: FileText }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Profile Information</h2>
            <p className="text-sm text-gray-600">Update your personal information and account settings</p>
          </div>
          <form onSubmit={handleProfileUpdate} className="p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                <input
                  type="text"
                  value={profileForm.firstName}
                  onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                <input
                  type="text"
                  value={profileForm.lastName}
                  onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="email"
                    value={profileForm.email}
                    disabled
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-500"
                  />
                  {customer?.isEmailVerified ? (
                    <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {customer?.isPhoneVerified ? (
                    <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 shrink-0" />
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                <input
                  type="text"
                  value={profileForm.userName}
                  disabled
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50 text-gray-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                <input
                  type="date"
                  value={profileForm.dateOfBirth}
                  onChange={(e) => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-md font-medium text-gray-900 mb-4">Change Password</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={profileForm.currentPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-gray-400" />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                  <input
                    type="password"
                    value={profileForm.newPassword}
                    onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                  <input
                    type="password"
                    value={profileForm.confirmPassword}
                    onChange={(e) => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={saving || profileForm.newPassword !== profileForm.confirmPassword}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Store Tab */}
      {activeTab === 'store' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Store Information</h2>
            <p className="text-sm text-gray-600">Manage your store details and business information</p>
          </div>
          <form onSubmit={handleStoreUpdate} className="p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
                <input
                  type="text"
                  value={storeForm.store_name}
                  onChange={(e) => setStoreForm({ ...storeForm, store_name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Store URL</label>
                <input
                  type="url"
                  value={storeForm.store_url}
                  onChange={(e) => setStoreForm({ ...storeForm, store_url: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Store Description</label>
                <textarea
                  value={storeForm.store_description}
                  onChange={(e) => setStoreForm({ ...storeForm, store_description: e.target.value })}
                  rows={4}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                <input
                  type="text"
                  value={storeForm.city}
                  onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
                <input
                  type="text"
                  value={storeForm.pincode}
                  onChange={(e) => setStoreForm({ ...storeForm, pincode: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <textarea
                  value={storeForm.address}
                  onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Business Hours</label>
                <input
                  type="text"
                  value={storeForm.business_hours}
                  onChange={(e) => setStoreForm({ ...storeForm, business_hours: e.target.value })}
                  placeholder="e.g., Mon-Fri: 9AM-6PM, Sat: 10AM-4PM"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Commission (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={storeForm.commission}
                  onChange={(e) => setStoreForm({ ...storeForm, commission: parseFloat(e.target.value) || 0 })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-md font-medium text-gray-900 mb-4">Tax Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tax Name</label>
                  <input
                    type="text"
                    value={storeForm.tax_name}
                    onChange={(e) => setStoreForm({ ...storeForm, tax_name: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Tax Number</label>
                  <input
                    type="text"
                    value={storeForm.tax_number}
                    onChange={(e) => setStoreForm({ ...storeForm, tax_number: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">PAN Number</label>
                  <input
                    type="text"
                    value={storeForm.pan_number}
                    onChange={(e) => setStoreForm({ ...storeForm, pan_number: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Addresses Tab */}
      {activeTab === 'addresses' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-medium text-gray-900">Addresses</h2>
                <p className="text-sm text-gray-600">Manage your delivery and billing addresses</p>
              </div>
              <button
                onClick={() => setEditingAddress('new')}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Plus className="h-4 w-4" />
                <span>Add Address</span>
              </button>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            {addresses.length === 0 ? (
              <div className="text-center py-8">
                <MapPin className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No addresses</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by adding a new address.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {addresses.map((address) => (
                  <div key={address._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-medium text-gray-900">{address.label || address.addressType}</h3>
                        {address.isDefault && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Default
                          </span>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingAddress(address._id)}
                          className="text-blue-600 hover:text-blue-900 p-1.5 hover:bg-blue-50 rounded-md"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleAddressDelete(address._id)}
                          className="text-red-600 hover:text-red-900 p-1.5 hover:bg-red-50 rounded-md"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p className="font-medium">{address.addressLine1}</p>
                      {address.addressLine2 && <p>{address.addressLine2}</p>}
                      <p>{address.city}, {address.state} {address.postalCode}</p>
                      <p>{address.country}</p>
                      {address.nearestLandmark && (
                        <p className="text-xs text-gray-500 pt-1">Near: {address.nearestLandmark}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === 'documents' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-medium text-gray-900">Documents</h2>
                <p className="text-sm text-gray-600">Manage your verification documents</p>
              </div>
              <button
                onClick={() => router.push('/seller/documents')}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Documents</span>
              </button>
            </div>
          </div>
          <div className="p-4 sm:p-6">
            {documents.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No documents</h3>
                <p className="mt-1 text-sm text-gray-500">Upload your verification documents to get started.</p>
                <div className="mt-6">
                  <button
                    onClick={() => router.push('/seller/documents')}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                  >
                    <Upload className="-ml-1 mr-2 h-5 w-5" />
                    Upload Documents
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {documents.map((document) => (
                  <div key={document._id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-gray-200 rounded-lg gap-4">
                    <div className="flex items-center space-x-4">
                      <FileText className="h-8 w-8 text-gray-400 shrink-0" />
                      <div>
                        <h3 className="font-medium text-gray-900 text-sm truncate max-w-[200px] sm:max-w-xs">
                          {document.file_name}
                        </h3>
                        <p className="text-xs text-gray-500 uppercase tracking-tighter">{document.document_type}</p>
                        <p className="text-[10px] text-gray-400">Uploaded: {new Date(document.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end space-x-4 ml-12 sm:ml-0">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(document.status)}`}>
                        {getStatusIcon(document.status)}
                        <span className="ml-1 capitalize">{document.status}</span>
                      </span>
                      <a
                        href={document.s3_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-900 p-1 bg-blue-50 rounded-full"
                      >
                        <Eye className="h-4 w-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Address Form Modal */}
      {editingAddress && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl max-h-[95vh] overflow-y-auto shadow-2xl">
            <AddressForm
              address={editingAddress === 'new' ? undefined : addresses.find(a => a._id === editingAddress)}
              onSave={handleAddressSave}
              onCancel={() => setEditingAddress(null)}
              saving={saving}
            />
          </div>
        </div>
      )}
    </div>
  );
}