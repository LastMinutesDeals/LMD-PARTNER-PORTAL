'use client';

import { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Edit3, Save, X } from 'lucide-react';

interface AvailabilityEntry {
  date: string;
  price_per_night: number;
  available_rooms: number;
  is_available: boolean;
}

interface HotelAvailabilityCalendarProps {
  availability: AvailabilityEntry[];
  onAvailabilityChange: (availability: AvailabilityEntry[]) => void;
}

export default function HotelAvailabilityCalendar({ 
  availability, 
  onAvailabilityChange 
}: HotelAvailabilityCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [isAddingEntry, setIsAddingEntry] = useState(false);
  const [editingEntry, setEditingEntry] = useState<string | null>(null);
  const [newEntry, setNewEntry] = useState({
    price_per_night: 0,
    available_rooms: 1,
    is_available: true
  });

  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Generate calendar days for current month
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }

    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const getAvailabilityForDate = (date: Date) => {
    const dateStr = formatDate(date);
    // Handle both ISO date strings and YYYY-MM-DD format
    return availability.find(entry => {
      const entryDate = entry.date.includes('T') 
        ? new Date(entry.date).toISOString().split('T')[0]
        : entry.date;
      return entryDate === dateStr;
    });
  };

  const isDateInPast = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  const handleDateClick = (date: Date) => {
    if (isDateInPast(date)) {
      return; // Don't allow selection of past dates
    }

    const dateStr = formatDate(date);
    const existingEntry = availability.find(entry => {
      const entryDate = entry.date.includes('T') 
        ? new Date(entry.date).toISOString().split('T')[0]
        : entry.date;
      return entryDate === dateStr;
    });
    
    if (existingEntry) {
      // If entry exists, just select the date for viewing
      setSelectedDate(dateStr);
      setIsAddingEntry(false);
      setEditingEntry(null);
    } else {
      // If no entry exists, start adding new one
      setSelectedDate(dateStr);
      setIsAddingEntry(true);
      setNewEntry({
        price_per_night: 0,
        available_rooms: 1,
        is_available: true
      });
    }
  };

  const handleAddEntry = () => {
    if (!selectedDate || isDateInPast(new Date(selectedDate))) {
      alert('Please select a valid future date');
      return;
    }

    const existingEntry = availability.find(entry => {
      const entryDate = entry.date.includes('T') 
        ? new Date(entry.date).toISOString().split('T')[0]
        : entry.date;
      return entryDate === selectedDate;
    });
    if (existingEntry) {
      alert('Availability for this date already exists');
      return;
    }

    const newAvailabilityEntry: AvailabilityEntry = {
      date: selectedDate,
      ...newEntry
    };

    onAvailabilityChange([...availability, newAvailabilityEntry]);
    setIsAddingEntry(false);
    setSelectedDate('');
    setNewEntry({
      price_per_night: 0,
      available_rooms: 1,
      is_available: true
    });
  };

  const handleUpdateEntry = (date: string) => {
    const entry = availability.find(e => {
      const entryDate = e.date.includes('T') 
        ? new Date(e.date).toISOString().split('T')[0]
        : e.date;
      return entryDate === date;
    });
    if (!entry) return;

    const updatedAvailability = availability.map(e => {
      const entryDate = e.date.includes('T') 
        ? new Date(e.date).toISOString().split('T')[0]
        : e.date;
      return entryDate === date ? { ...e, ...newEntry } : e;
    });

    onAvailabilityChange(updatedAvailability);
    setEditingEntry(null);
    setNewEntry({
      price_per_night: 0,
      available_rooms: 1,
      is_available: true
    });
  };

  const handleDeleteEntry = (date: string) => {
    const updatedAvailability = availability.filter(entry => {
      const entryDate = entry.date.includes('T') 
        ? new Date(entry.date).toISOString().split('T')[0]
        : entry.date;
      return entryDate !== date;
    });
    onAvailabilityChange(updatedAvailability);
  };

  const startEditing = (entry: AvailabilityEntry) => {
    const entryDate = entry.date.includes('T') 
      ? new Date(entry.date).toISOString().split('T')[0]
      : entry.date;
    setEditingEntry(entryDate);
    setNewEntry({
      price_per_night: entry.price_per_night,
      available_rooms: entry.available_rooms,
      is_available: entry.is_available
    });
  };

  const days = getDaysInMonth(currentMonth);
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-5 w-5 text-green-600" />
        <h3 className="text-lg font-semibold text-gray-900">Hotel Availability Calendar</h3>
      </div>

      {/* Add New Entry */}
      <div className="mb-6 p-4 border border-gray-200 rounded-lg">
        <div className="flex items-center gap-4 mb-4">
          <button
            type="button"
            onClick={() => setIsAddingEntry(!isAddingEntry)}
            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus className="h-4 w-4" />
            Add Availability
          </button>
          {selectedDate && (
            <span className="text-sm text-gray-600">
              Selected Date: {new Date(selectedDate).toLocaleDateString()}
            </span>
          )}
        </div>

        {isAddingEntry && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price per Night (₹) *
              </label>
              <input
                type="number"
                value={newEntry.price_per_night}
                onChange={(e) => setNewEntry(prev => ({ ...prev, price_per_night: Number(e.target.value) }))}
                min="0"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Available Rooms *
              </label>
              <input
                type="number"
                value={newEntry.available_rooms}
                onChange={(e) => setNewEntry(prev => ({ ...prev, available_rooms: Number(e.target.value) }))}
                min="1"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={handleAddEntry}
                disabled={!selectedDate || newEntry.price_per_night <= 0}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsAddingEntry(false)}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Calendar View */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-md font-medium text-gray-700">
            {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </h4>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
              className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50"
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentMonth(new Date())}
              className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50"
            >
              Today
            </button>
            <button
              onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
              className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-2 text-center text-sm font-medium text-gray-500 bg-gray-50">
              {day}
            </div>
          ))}
          
          {days.map((day, index) => {
            if (!day) {
              return <div key={index} className="p-2" />;
            }

            const entry = getAvailabilityForDate(day);
            const isPast = isDateInPast(day);
            const isToday = formatDate(day) === formatDate(new Date());
            const isSelected = selectedDate === formatDate(day);
            const isEditing = editingEntry === formatDate(day);

            return (
              <div
                key={index}
                onClick={() => handleDateClick(day)}
                className={`p-2 border border-gray-200 min-h-[100px] cursor-pointer transition-all duration-200 ${
                  isPast ? 'bg-gray-100 cursor-not-allowed' : 'bg-white hover:bg-gray-50'
                } ${isToday ? 'ring-2 ring-blue-500' : ''} ${
                  isSelected ? 'ring-2 ring-green-500 bg-green-50' : ''
                } ${isEditing ? 'ring-2 ring-yellow-500 bg-yellow-50' : ''}`}
              >
                <div className="text-sm font-medium text-gray-700 mb-1">
                  {day.getDate()}
                </div>
                
                {entry && (
                  <div className="text-xs space-y-1">
                    <div className="text-green-600 font-semibold">
                      ₹{Number(entry.price_per_night ?? 0).toLocaleString()}
                    </div>
                    <div className="text-gray-600">
                      {entry.available_rooms} room{entry.available_rooms > 1 ? 's' : ''}
                    </div>
                    {!entry.is_available && (
                      <div className="text-red-600 font-medium">Unavailable</div>
                    )}
                    {!isPast && (
                      <div className="flex gap-1 mt-1">
                                                 <button
                           type="button"
                           onClick={(e) => {
                             e.stopPropagation();
                             e.preventDefault();
                             startEditing(entry);
                           }}
                           className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                           title="Edit"
                         >
                           <Edit3 className="h-3 w-3" />
                         </button>
                                                 <button
                           type="button"
                           onClick={(e) => {
                             e.stopPropagation();
                             e.preventDefault();
                             const entryDate = entry.date.includes('T') 
                               ? new Date(entry.date).toISOString().split('T')[0]
                               : entry.date;
                             handleDeleteEntry(entryDate);
                           }}
                           className="p-1 text-red-600 hover:bg-red-50 rounded"
                           title="Delete"
                         >
                           <Trash2 className="h-3 w-3" />
                         </button>
                      </div>
                    )}
                  </div>
                )}
                
                {!entry && !isPast && (
                  <div className="text-xs text-gray-400 mt-1">
                    Click to add
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Modal */}
      {editingEntry && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Edit Availability</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={editingEntry}
                  disabled
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price per Night (₹)
                </label>
                <input
                  type="number"
                  value={newEntry.price_per_night}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, price_per_night: Number(e.target.value) }))}
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Available Rooms
                </label>
                <input
                  type="number"
                  value={newEntry.available_rooms}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, available_rooms: Number(e.target.value) }))}
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_available"
                  checked={newEntry.is_available}
                  onChange={(e) => setNewEntry(prev => ({ ...prev, is_available: e.target.checked }))}
                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                />
                <label htmlFor="is_available" className="text-sm text-gray-700">
                  Available for booking
                </label>
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button
                onClick={() => handleUpdateEntry(editingEntry)}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Save Changes
              </button>
              <button
                onClick={() => setEditingEntry(null)}
                className="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Availability List */}
      {availability.length > 0 && (
        <div className="mt-6">
          <h4 className="text-md font-medium text-gray-700 mb-3">Current Availability</h4>
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 rounded-lg">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Date</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Price per Night</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Available Rooms</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {availability
                  .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
                  .map((entry) => (
                    <tr key={entry.date} className="border-t border-gray-200">
                      <td className="px-4 py-2 text-sm text-gray-700">
                        {new Date(entry.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-700">
                        ₹{Number(entry.price_per_night ?? 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-700">
                        {entry.available_rooms}
                      </td>
                      <td className="px-4 py-2 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          entry.is_available 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {entry.is_available ? 'Available' : 'Unavailable'}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-sm">
                        <div className="flex gap-2">
                                                     <button
                             type="button"
                             onClick={(e) => {
                               e.preventDefault();
                               startEditing(entry);
                             }}
                             className="text-blue-600 hover:text-blue-800"
                             title="Edit"
                           >
                             <Edit3 className="h-4 w-4" />
                           </button>
                                                     <button
                             type="button"
                             onClick={(e) => {
                               e.preventDefault();
                               const entryDate = entry.date.includes('T') 
                                 ? new Date(entry.date).toISOString().split('T')[0]
                                 : entry.date;
                               handleDeleteEntry(entryDate);
                             }}
                             className="text-red-600 hover:text-red-800"
                             title="Delete"
                           >
                             <Trash2 className="h-4 w-4" />
                           </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
} 