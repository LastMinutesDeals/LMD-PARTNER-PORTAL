'use client';

import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Calendar,
  X,
  RefreshCw,
  Plus,
  Edit,
  FileText,
  AlertTriangle,
  Info
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { API_CONFIG, buildApiUrl, getDefaultHeaders } from '@/config/api';

interface TrackingEvent {
  _id: string;
  order_id: string;
  status: string;
  description: string;
  location?: string;
  tracking_number?: string;
  timestamp: string;
}

interface OrderTrackingManagementProps {
  orderId: string;
  currentStatus: string;
  onStatusUpdate?: (newStatus: string) => void;
}

const ORDER_STATUSES = [
  { value: 'pending', label: 'Pending', icon: Clock },
  { value: 'confirmed', label: 'Confirmed', icon: CheckCircle },
  { value: 'processing', label: 'Processing', icon: Package },
  { value: 'shipped', label: 'Shipped', icon: Truck },
  { value: 'delivered', label: 'Delivered', icon: CheckCircle },
  { value: 'cancelled', label: 'Cancelled', icon: X },
];

const TRACKING_EVENT_TYPES = [
  { value: 'order_created', label: 'Order Created', icon: FileText },
  { value: 'order_confirmed', label: 'Order Confirmed', icon: CheckCircle },
  { value: 'processing_started', label: 'Processing Started', icon: Package },
  { value: 'shipped', label: 'Shipped', icon: Truck },
  { value: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { value: 'delivered', label: 'Delivered', icon: CheckCircle },
  { value: 'delivery_failed', label: 'Delivery Failed', icon: AlertTriangle },
  { value: 'returned', label: 'Returned', icon: X },
  { value: 'custom', label: 'Custom Update', icon: Info },
];

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  processing: "bg-purple-100 text-purple-800 border-purple-200",
  shipped: "bg-indigo-100 text-indigo-800 border-indigo-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  refunded: "bg-orange-100 text-orange-800 border-orange-200",
  failed: "bg-red-100 text-red-800 border-red-200",
};

export default function OrderTrackingManagement({ 
  orderId, 
  currentStatus, 
  onStatusUpdate 
}: OrderTrackingManagementProps) {
  const [trackingHistory, setTrackingHistory] = useState<TrackingEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<TrackingEvent | null>(null);
  const [showSelect, setShowSelect] = useState(false);
  
  const [formData, setFormData] = useState({
    status: '',
    description: '',
    location: '',
    tracking_number: '',
  });

  const getProgressPercentage = (status: string) => {
    const progressMap: Record<string, number> = {
      pending: 10,
      confirmed: 20,
      processing: 40,
      shipped: 70,
      delivered: 100,
      cancelled: 0,
    };
    return progressMap[status] || 0;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusIcon = (status: string) => {
    const statusObj = ORDER_STATUSES.find(s => s.value === status);
    return statusObj ? statusObj.icon : Clock;
  };

  const getStatusColor = (status: string) => {
    return statusColors[status as keyof typeof statusColors] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getEventTypeIcon = (eventType: string) => {
    const eventObj = TRACKING_EVENT_TYPES.find(e => e.value === eventType);
    return eventObj ? eventObj.icon : Info;
  };

  const getEventTypeInfo = (eventType: string) => {
    const eventObj = TRACKING_EVENT_TYPES.find(e => e.value === eventType);
    return eventObj || TRACKING_EVENT_TYPES[8]; // Default to custom
  };

  const fetchTrackingHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        buildApiUrl(`${API_CONFIG.ENDPOINTS.RETAIL.ORDERS}/${orderId}/tracking`),
        {
          method: 'GET',
          headers: getDefaultHeaders(),
        }
      );

      if (response.ok) {
        const data = await response.json();
        setTrackingHistory(data.data?.tracking_events || data.data || []);
      } else {
        console.error('Failed to fetch tracking history');
        toast.error('Failed to load tracking history');
      }
    } catch (error) {
      console.error('Error fetching tracking history:', error);
      toast.error('Error loading tracking history');
    } finally {
      setLoading(false);
    }
  };

  const addTrackingEvent = async () => {
    try {
      setLoading(true);
      const eventData = {
        order_id: orderId,
        status: formData.status,
        description: formData.description,
        location: formData.location,
        tracking_number: formData.tracking_number,
      };

      const response = await fetch(
        buildApiUrl(`${API_CONFIG.ENDPOINTS.RETAIL.ORDERS}/${orderId}/tracking`),
        {
          method: 'POST',
          headers: getDefaultHeaders(),
          body: JSON.stringify(eventData),
        }
      );

      if (response.ok) {
        const data = await response.json();
        toast.success('Tracking event added successfully');
        setTrackingHistory(prev => [data.data, ...prev]);
        resetForm();
        setShowAddForm(false);
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Failed to add tracking event');
      }
    } catch (error) {
      console.error('Error adding tracking event:', error);
      toast.error('Error adding tracking event');
    } finally {
      setLoading(false);
    }
  };

  const updateTrackingEvent = async () => {
    if (!editingEvent) return;

    try {
      setLoading(true);
      const eventData = {
        status: formData.status,
        description: formData.description,
        location: formData.location,
        tracking_number: formData.tracking_number,
      };

      const response = await fetch(
        buildApiUrl(`${API_CONFIG.ENDPOINTS.RETAIL.ORDERS}/${orderId}/tracking/${editingEvent._id}`),
        {
          method: 'PUT',
          headers: getDefaultHeaders(),
          body: JSON.stringify(eventData),
        }
      );

      if (response.ok) {
        const data = await response.json();
        toast.success('Tracking event updated successfully');
        setTrackingHistory(prev => 
          prev.map(event => 
            event._id === editingEvent._id ? data.data : event
          )
        );
        resetForm();
        setEditingEvent(null);
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Failed to update tracking event');
      }
    } catch (error) {
      console.error('Error updating tracking event:', error);
      toast.error('Error updating tracking event');
    } finally {
      setLoading(false);
    }
  };

  const deleteTrackingEvent = async (eventId: string) => {
    if (!confirm('Are you sure you want to delete this tracking event?')) return;

    try {
      setLoading(true);
      const response = await fetch(
        buildApiUrl(`${API_CONFIG.ENDPOINTS.RETAIL.ORDERS}/${orderId}/tracking/${eventId}`),
        {
          method: 'DELETE',
          headers: getDefaultHeaders(),
        }
      );

      if (response.ok) {
        toast.success('Tracking event deleted successfully');
        setTrackingHistory(prev => prev.filter(event => event._id !== eventId));
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Failed to delete tracking event');
      }
    } catch (error) {
      console.error('Error deleting tracking event:', error);
      toast.error('Error deleting tracking event');
    } finally {
      setLoading(false);
    }
  };

  const handleEditEvent = (event: TrackingEvent) => {
    setEditingEvent(event);
    setFormData({
      status: event.status,
      description: event.description,
      location: event.location || '',
      tracking_number: event.tracking_number || '',
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setFormData({
      status: '',
      description: '',
      location: '',
      tracking_number: '',
    });
  };

  const handleToggleForm = () => {
    if (showAddForm) {
      setShowAddForm(false);
      resetForm();
      setEditingEvent(null);
    } else {
      setShowAddForm(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingEvent) {
      updateTrackingEvent();
    } else {
      addTrackingEvent();
    }
  };

  useEffect(() => {
    fetchTrackingHistory();
  }, [orderId]);

  return (
    <div className="space-y-6">
      {/* Order Progress */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Package className="h-5 w-5" />
            Order Progress
          </h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Current Status</span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(currentStatus)}`}>
                {currentStatus}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${getProgressPercentage(currentStatus)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Tracking Event Form */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Plus className="h-5 w-5" />
              {editingEvent ? 'Edit Tracking Event' : 'Add Tracking Event'}
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                onClick={handleToggleForm}
              >
                {showAddForm ? 'Cancel' : 'Add Event'}
              </button>
              <button
                type="button"
                className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                onClick={fetchTrackingHistory}
                disabled={loading}
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
        
        {showAddForm && (
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                    Event Type
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-left focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                      onClick={() => setShowSelect(!showSelect)}
                    >
                      <span className={formData.status ? 'text-gray-900' : 'text-gray-500'}>
                        {formData.status ? getEventTypeInfo(formData.status).label : 'Select event type'}
                      </span>
                      <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {showSelect && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                        {TRACKING_EVENT_TYPES.map((eventType) => (
                          <button
                            key={eventType.value}
                            type="button"
                            className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, status: eventType.value }));
                              setShowSelect(false);
                            }}
                          >
                            <eventType.icon className="h-4 w-4" />
                            {eventType.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Enter location"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  />
                </div>

                <div>
                  <label htmlFor="tracking_number" className="block text-sm font-medium text-gray-700 mb-1">
                    Tracking Number
                  </label>
                  <input
                    type="text"
                    id="tracking_number"
                    value={formData.tracking_number}
                    onChange={(e) => setFormData(prev => ({ ...prev, tracking_number: e.target.value }))}
                    placeholder="Enter tracking number"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter event description"
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={loading || !formData.status || !formData.description}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-b-2 border-white rounded-full mr-2"></div>
                      {editingEvent ? 'Updating...' : 'Adding...'}
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4 mr-2" />
                      {editingEvent ? 'Update Event' : 'Add Event'}
                    </>
                  )}
                </button>
                {editingEvent && (
                  <button
                    type="button"
                    className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    onClick={() => {
                      setEditingEvent(null);
                      resetForm();
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Tracking History */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Tracking History
          </h3>
        </div>
        <div className="p-6">
          {loading && trackingHistory.length === 0 ? (
            <div className="text-center py-8">
              <div className="animate-spin h-8 w-8 border-b-2 border-green-600 rounded-full mx-auto mb-4"></div>
              <p className="text-gray-600">Loading tracking history...</p>
            </div>
          ) : trackingHistory.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No tracking events found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {trackingHistory.map((event) => {
                const EventIcon = getEventTypeInfo(event.status).icon;
                return (
                  <div
                    key={event._id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <EventIcon className="h-5 w-5 text-gray-600" />
                            <span className="font-medium text-gray-900">{event.description}</span>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                            {event.status}
                          </span>
                        </div>
                        
                        <div className="text-sm text-gray-600 space-y-1 pl-7">
                          <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(event.timestamp)}
                            </span>
                            {event.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {event.location}
                              </span>
                            )}
                          </div>
                          
                          {event.tracking_number && (
                            <p>Tracking: {event.tracking_number}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        <button
                          type="button"
                          className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                          onClick={() => handleEditEvent(event)}
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-red-600 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                          onClick={() => deleteTrackingEvent(event._id)}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 