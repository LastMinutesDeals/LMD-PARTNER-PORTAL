'use client';

import { Film, Clock, Users, Star, Hash } from 'lucide-react';

interface MovieTicketFieldsProps {
  typeSpecific: any;
  updateTypeSpecific: (data: any) => void;
  movieId?: string;
  updateMovieId?: (movieId: string) => void;
}

export default function MovieTicketFields({ typeSpecific, updateTypeSpecific, movieId, updateMovieId }: MovieTicketFieldsProps) {
  const updateField = (field: string, value: any) => {
    // Clean up any event object to prevent validation errors
    const cleanedTypeSpecific = { ...typeSpecific };
    if (cleanedTypeSpecific.event) {
      delete cleanedTypeSpecific.event;
    }
    
    updateTypeSpecific({
      ...cleanedTypeSpecific,
      movie: {
        ...cleanedTypeSpecific.movie,
        [field]: value
      }
    });
  };

  const updateGenre = (genre: string, isChecked: boolean) => {
    const currentGenres = typeSpecific.movie?.genre || [];
    const updatedGenres = isChecked 
      ? [...currentGenres, genre]
      : currentGenres.filter((g: string) => g !== genre);
    
    updateField('genre', updatedGenres);
  };

  const genres = [
    'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary',
    'Drama', 'Family', 'Fantasy', 'Horror', 'Mystery', 'Romance',
    'Sci-Fi', 'Thriller', 'War', 'Western'
  ];

  const ageRatings = ['G', 'PG', 'PG-13', 'R', 'NC-17', 'U', 'U/A', 'A'];

  const eventTypes = [
    'Premiere', 'Special Screening', 'Film Festival', 'Movie Marathon',
    'Director Cut', 'Anniversary Screening', 'Midnight Show', 'Matinee',
    'Weekend Special', 'Holiday Special', 'Student Special', 'Senior Citizen Special'
  ];

  const updateEventType = (eventType: string, isChecked: boolean) => {
    const currentEventTypes = typeSpecific.movie?.event_type || [];
    const updatedEventTypes = isChecked 
      ? [...currentEventTypes, eventType]
      : currentEventTypes.filter((et: string) => et !== eventType);
    
    updateField('event_type', updatedEventTypes);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center gap-2 mb-4">
        <Film className="h-5 w-5 text-purple-600" />
        <h2 className="text-lg font-semibold text-gray-900">Movie Ticket Details</h2>
      </div>

      {/* Movie ID Field */}
      {updateMovieId && (
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Hash className="h-4 w-4 text-blue-600" />
            <label className="block text-sm font-medium text-blue-900">
              Movie ID *
            </label>
          </div>
          <p className="text-xs text-blue-700 mb-3">
            Admin-provided unique identifier to group the same movie from different vendors. 
            This should be the same ID used by all vendors for the same movie (e.g., "dhadak_2024").
          </p>
          <input
            type="text"
            value={movieId || ''}
            onChange={(e) => updateMovieId(e.target.value)}
            required
            className="w-full border border-blue-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter admin-provided movie ID (e.g., dhadak_2024)"
          />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Movie Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Movie Duration (minutes) *
          </label>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-400" />
            <input
              type="number"
              value={typeSpecific.movie?.duration || ''}
              onChange={(e) => updateField('duration', parseInt(e.target.value) || 0)}
              required
              min="1"
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="120"
            />
          </div>
        </div>

        {/* Language */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Language *
          </label>
          <select
            value={typeSpecific.movie?.language || ''}
            onChange={(e) => updateField('language', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">Select Language</option>
            <option value="Hindi">Hindi</option>
            <option value="English">English</option>
            <option value="Tamil">Tamil</option>
            <option value="Telugu">Telugu</option>
            <option value="Kannada">Kannada</option>
            <option value="Malayalam">Malayalam</option>
            <option value="Bengali">Bengali</option>
            <option value="Marathi">Marathi</option>
            <option value="Gujarati">Gujarati</option>
            <option value="Punjabi">Punjabi</option>
            <option value="Other">Other</option>
          </select>
        </div>

        {/* Age Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Age Rating *
          </label>
          <select
            value={typeSpecific.movie?.age_rating || ''}
            onChange={(e) => updateField('age_rating', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">Select Age Rating</option>
            {ageRatings.map((rating) => (
              <option key={rating} value={rating}>{rating}</option>
            ))}
          </select>
        </div>

        {/* Release Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Release Date
          </label>
          <input
            type="date"
            value={typeSpecific.movie?.release_date || ''}
            onChange={(e) => updateField('release_date', e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Genres */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Movie Genres *
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {genres.map((genre) => (
              <div key={genre} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`genre-${genre}`}
                  checked={typeSpecific.movie?.genre?.includes(genre) || false}
                  onChange={(e) => updateGenre(genre, e.target.checked)}
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                />
                <label htmlFor={`genre-${genre}`} className="text-sm text-gray-700">
                  {genre}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Event Type */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {eventTypes.map((eventType) => (
              <div key={eventType} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id={`event-${eventType}`}
                  checked={typeSpecific.movie?.event_type?.includes(eventType) || false}
                  onChange={(e) => updateEventType(eventType, e.target.checked)}
                  className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
                />
                <label htmlFor={`event-${eventType}`} className="text-sm text-gray-700">
                  {eventType}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Theater Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Theater Name *
          </label>
          <input
            type="text"
            value={typeSpecific.movie?.theater_name || ''}
            onChange={(e) => updateField('theater_name', e.target.value)}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="Enter theater name"
          />
        </div>

         {/* Screen Number */}
         <div>
           <label className="block text-sm font-medium text-gray-700 mb-2">
             Screen Number
           </label>
           <input
             type="text"
             value={typeSpecific.movie?.screen_number || ''}
             onChange={(e) => updateField('screen_number', e.target.value)}
             className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
             placeholder="e.g., Screen 1, IMAX"
           />
         </div>

         {/* Show Time */}
         <div>
           <label className="block text-sm font-medium text-gray-700 mb-2">
             Show Time *
           </label>
           <input
             type="time"
             value={typeSpecific.movie?.show_time || ''}
             onChange={(e) => updateField('show_time', e.target.value)}
             required
             className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
           />
         </div>

         {/* Seat Type */}
         <div>
           <label className="block text-sm font-medium text-gray-700 mb-2">
             Seat Type
           </label>
           <select
             value={typeSpecific.movie?.seat_type || 'standard'}
             onChange={(e) => updateField('seat_type', e.target.value)}
             className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
           >
             <option value="standard">Standard</option>
             <option value="premium">Premium</option>
             <option value="vip">VIP</option>
             <option value="couple">Couple</option>
             <option value="recliner">Recliner</option>
           </select>
         </div>

         {/* Hall Name */}
         <div>
           <label className="block text-sm font-medium text-gray-700 mb-2">
             Hall Name
           </label>
           <input
             type="text"
             value={typeSpecific.movie?.hall_name || ''}
             onChange={(e) => updateField('hall_name', e.target.value)}
             className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
             placeholder="e.g., Main Hall, Dolby Atmos"
           />
         </div>

         {/* 3D Available */}
         <div className="md:col-span-2">
           <div className="flex items-center gap-3">
             <input
               type="checkbox"
               id="is_3d"
               checked={typeSpecific.movie?.is_3d || false}
               onChange={(e) => updateField('is_3d', e.target.checked)}
               className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
             />
             <label htmlFor="is_3d" className="text-sm font-medium text-gray-700">
               Movie is available in 3D
             </label>
           </div>
         </div>

         {/* Subtitles Available */}
         <div className="md:col-span-2">
           <div className="flex items-center gap-3">
             <input
               type="checkbox"
               id="has_subtitles"
               checked={typeSpecific.movie?.has_subtitles || false}
               onChange={(e) => updateField('has_subtitles', e.target.checked)}
               className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
             />
             <label htmlFor="has_subtitles" className="text-sm font-medium text-gray-700">
               Movie has subtitles
             </label>
           </div>
         </div>
       </div>
     </div>
   );
 } 