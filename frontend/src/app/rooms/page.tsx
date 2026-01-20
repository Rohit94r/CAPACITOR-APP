'use client';

import { useState, useEffect } from 'react';
import { roomsAPI, roommatesAPI } from '@/lib/supabaseAPI';
import { FormField, useFormValidation } from '@/components/FormField';
import Loading from '@/components/Loading';
import ErrorBoundary from '@/components/ErrorBoundary';
import { withErrorHandling, getErrorMessage } from '@/lib/errorHandling';

interface Room {
  id: string;
  title: string;
  description: string;
  rent: number;
  distance_km: string;
  room_type: string;
  property_type: string;
  furnishing: string;
  amenities: string | string[]; // Can be string or array based on DB
  contact: string;
  image_url?: string;
  images?: string[]; // Multiple photos support
  map_link: string;
  available: boolean;
  owner_id: string;
  gender_preference?: string;
}

interface Roommate {
  id: string;
  name: string;
  gender: string;
  budget: number;
  preferences: string;
  contact: string;
  location: string;
  image_url: string;
  available: boolean;
}

// Add Roommate Form Component with Enhanced Validation
function AddRoommateForm({ onSuccess }: { onSuccess: () => void }) {
  const { values, errors, isSubmitting, setIsSubmitting, updateValue, validateAll, reset } = useFormValidation(
    {
      name: '',
      gender: '',
      budget: '',
      location: '',
      preferences: '',
      contact: '',
    },
    {
      name: { required: true, minLength: 2, maxLength: 50 },
      gender: { required: true },
      budget: { required: true, min: 1000, max: 100000 },
      location: { required: true, minLength: 2 },
      contact: { required: true, pattern: /^[0-9]{10}$/, custom: (val) => {
        const cleaned = val.replace(/\D/g, '');
        return cleaned.length !== 10 ? 'Please enter a valid 10-digit phone number' : null;
      }}
    }
  );

  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!validateAll()) return;
    
    setIsSubmitting(true);

    const { error: apiError } = await withErrorHandling(async () => {
      await roommatesAPI.createRoommate({
        ...values,
        budget: parseFloat(values.budget),
        available: true,
      });
    }, 'Create roommate request');

    if (apiError) {
      setError(getErrorMessage(apiError));
    } else {
      reset();
      setShowForm(false);
      onSuccess();
    }
    
    setIsSubmitting(false);
  };

  if (!showForm) {
    return (
      <button
        onClick={() => setShowForm(true)}
        className="bg-primary-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        aria-label="Add your roommate request"
      >
        + Add Your Roommate Request
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg" role="alert">
          {error}
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Your Name"
          name="name"
          value={values.name}
          onChange={updateValue}
          validation={{ required: true, minLength: 2, maxLength: 50 }}
          placeholder="Enter your full name"
        />
        
        <FormField
          label="Gender"
          name="gender"
          type="select"
          value={values.gender}
          onChange={updateValue}
          validation={{ required: true }}
          options={[
            { value: 'male', label: 'Boys' },
            { value: 'female', label: 'Girls' }
          ]}
        />
        
        <FormField
          label="Budget"
          name="budget"
          type="number"
          value={values.budget}
          onChange={updateValue}
          validation={{ required: true, min: 1000, max: 100000 }}
          placeholder="Monthly budget in ₹"
        />
        
        <FormField
          label="Preferred Location"
          name="location"
          value={values.location}
          onChange={updateValue}
          validation={{ required: true, minLength: 2 }}
          placeholder="Area or locality"
        />
        
        <FormField
          label="Contact Number"
          name="contact"
          type="tel"
          value={values.contact}
          onChange={updateValue}
          validation={{ required: true, pattern: /^[0-9]{10}$/ }}
          placeholder="10-digit mobile number"
        />
      </div>
      
      <FormField
        label="About You & Preferences"
        name="preferences"
        type="textarea"
        value={values.preferences}
        onChange={updateValue}
        placeholder="Tell us about yourself and what you're looking for in a roommate..."
        rows={3}
      />
      
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-primary-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
        >
          {isSubmitting ? 'Adding...' : 'Add Request'}
        </button>
        <button
          type="button"
          onClick={() => {
            setShowForm(false);
            reset();
            setError('');
          }}
          className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg font-semibold hover:bg-gray-300 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

// Room Card Component with Enhanced Photo Gallery
function RoomCard({ room }: { room: Room }) {
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [showGallery, setShowGallery] = useState(false);
  const images = (room.images && room.images.length > 0) ? room.images : (room.image_url ? [room.image_url] : []);

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 1) {
      setCurrentImgIndex((prev) => (prev + 1) % images.length);
    }
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 1) {
      setCurrentImgIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  const openGallery = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 0) {
      setShowGallery(true);
    }
  };

  // Parse amenities if it's a string (legacy)
  const amenitiesList = Array.isArray(room.amenities)
    ? room.amenities
    : (typeof room.amenities === 'string' ? room.amenities.split(',').map(s => s.trim()) : []);

  return (
    <>
      <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100 group">
        <div className="h-56 bg-gradient-to-br from-blue-100 to-blue-200 w-full relative overflow-hidden cursor-pointer" onClick={openGallery}>
          {images.length > 0 ? (
            <img
              src={images[currentImgIndex]}
              alt={`${room.title} - View ${currentImgIndex + 1}`}
              className="w-full h-full object-cover transition-opacity duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-gray-500 font-medium">📷 No Images</span>
            </div>
          )}

          {/* Photo Gallery Indicator */}
          {images.length > 1 && (
            <div className="absolute top-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
              </svg>
              {images.length}
            </div>
          )}

          {/* Slider Controls */}
          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
              </button>
              <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                {currentImgIndex + 1} / {images.length}
              </div>
            </>
          )}

          <div className="absolute top-3 right-3">
            <span className={`px-2 py-1 rounded-lg text-xs font-semibold shadow-sm ${room.available ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
              {room.available ? 'Available' : 'Taken'}
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-xl font-bold text-gray-900 pr-2 flex-1">{room.title}</h3>
            <span className="text-2xl font-bold text-primary-600 flex-shrink-0">
              ₹{room.rent}<span className="text-sm text-gray-500 font-normal">/mo</span>
            </span>
          </div>

          <p className="mt-2 text-gray-600 line-clamp-2 mb-4 text-sm">{room.description}</p>

          <div className="flex flex-wrap gap-y-2 gap-x-4 text-sm text-gray-600 mb-4">
            {room.distance_km && (
              <div className="flex items-center" title="Distance from College">
                <span className="mr-1">🚶</span> {room.distance_km} km
              </div>
            )}
            {room.property_type && (
              <div className="flex items-center capitalize">
                <span className="mr-1">🏠</span> {room.property_type}
              </div>
            )}
            {room.room_type && (
              <div className="flex items-center capitalize">
                <span className="mr-1">🛏️</span> {room.room_type}
              </div>
            )}
            {room.furnishing && (
              <div className="flex items-center capitalize">
                <span className="mr-1">🪑</span> {room.furnishing}
              </div>
            )}
            {room.gender_preference && room.gender_preference !== 'any' && (
              <div className="flex items-center capitalize">
                <span className="mr-1">{room.gender_preference === 'male' ? '👨' : '👩'}</span> {room.gender_preference} only
              </div>
            )}
          </div>

          {amenitiesList.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {amenitiesList.slice(0, 4).map((amenity, idx) => (
                <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                  {amenity}
                </span>
              ))}
              {amenitiesList.length > 4 && (
                <span className="text-xs text-gray-500 self-center">+{amenitiesList.length - 4} more</span>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
            <a
              href={`tel:${room.contact}`}
              className="flex items-center justify-center bg-primary-600 hover:bg-primary-700 text-white py-2.5 rounded-xl font-semibold text-sm transition-colors shadow"
            >
              📞 Call Now
            </a>
            {room.map_link ? (
              <a
                href={room.map_link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-800 py-2.5 rounded-xl font-semibold text-sm transition-colors"
              >
                📍 Location
              </a>
            ) : (
              <button
                onClick={openGallery}
                className="flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-800 py-2.5 rounded-xl font-semibold text-sm transition-colors"
                disabled={images.length === 0}
              >
                📷 Photos ({images.length})
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Photo Gallery Modal */}
      {showGallery && images.length > 0 && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setShowGallery(false)}>
          <div className="relative max-w-4xl max-h-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowGallery(false)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300 text-2xl font-bold z-10"
            >
              ✕
            </button>
            
            <div className="relative">
              <img
                src={images[currentImgIndex]}
                alt={`${room.title} - Photo ${currentImgIndex + 1}`}
                className="max-w-full max-h-[80vh] object-contain rounded-lg"
              />
              
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-3 rounded-full"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                  </button>
                  
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/50 text-white px-3 py-1 rounded-full text-sm">
                    {currentImgIndex + 1} of {images.length}
                  </div>
                </>
              )}
            </div>
            
            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="flex justify-center mt-4 gap-2 max-w-full overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentImgIndex(idx)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      idx === currentImgIndex ? 'border-white' : 'border-transparent opacity-60 hover:opacity-80'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default function RoomsPage() {
  const [activeTab, setActiveTab] = useState<'rooms' | 'roommates'>('rooms');
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roommates, setRoommates] = useState<Roommate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    minRent: '',
    maxRent: '',
    maxDistance: '',
    location: '',
    propertyType: '',
    furnishing: '',
    genderPreference: '',
    amenities: [] as string[],
  });
  const [roommateFilters, setRoommateFilters] = useState({
    maxBudget: '',
    gender: '',
    location: '',
  });

  useEffect(() => {
    fetchRooms();
    fetchRoommates();
  }, []);

  const fetchRooms = async () => {
    const { data, error: apiError } = await withErrorHandling(async () => {
      const response = await roomsAPI.getRooms();
      return response.data.data;
    }, 'Fetch rooms');

    if (apiError) {
      setError(getErrorMessage(apiError));
    } else if (data) {
      setRooms(data);
    }
    
    setLoading(false);
  };

  const fetchRoommates = async () => {
    const { data, error: apiError } = await withErrorHandling(async () => {
      const response = await roommatesAPI.getRoommates();
      return response.data.data;
    }, 'Fetch roommates');

    if (apiError) {
      console.error('Error fetching roommates:', apiError);
    } else if (data) {
      setRoommates(data);
    }
  };

  // Filter rooms based on current filters
  const filteredRooms = rooms.filter(room => {
    if (filters.minRent && room.rent < parseInt(filters.minRent)) return false;
    if (filters.maxRent && room.rent > parseInt(filters.maxRent)) return false;
    if (filters.maxDistance && room.distance_km && parseFloat(room.distance_km) > parseFloat(filters.maxDistance)) return false;
    if (filters.location && !room.title.toLowerCase().includes(filters.location.toLowerCase()) && 
        !room.description?.toLowerCase().includes(filters.location.toLowerCase())) return false;
    if (filters.propertyType && room.property_type !== filters.propertyType) return false;
    if (filters.furnishing && room.furnishing !== filters.furnishing) return false;
    if (filters.genderPreference && room.gender_preference && room.gender_preference !== 'any' && room.gender_preference !== filters.genderPreference) return false;
    return true;
  });

  // Filter roommates based on current filters
  const filteredRoommates = roommates.filter(roommate => {
    if (roommateFilters.maxBudget && roommate.budget > parseInt(roommateFilters.maxBudget)) return false;
    if (roommateFilters.gender && roommateFilters.gender !== 'any' && roommate.gender !== roommateFilters.gender) return false;
    if (roommateFilters.location && !roommate.location?.toLowerCase().includes(roommateFilters.location.toLowerCase()) &&
        !roommate.preferences?.toLowerCase().includes(roommateFilters.location.toLowerCase())) return false;
    return true;
  });

  if (loading) {
    return <Loading fullScreen text="Loading accommodation options..." />;
  }

  return (
    <ErrorBoundary>
      <div className="bg-gray-50 min-h-screen pb-10">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg" role="alert">
              <strong>Error:</strong> {error}
              <button 
                onClick={() => {
                  setError('');
                  fetchRooms();
                  fetchRoommates();
                }}
                className="ml-4 underline hover:no-underline"
              >
                Try Again
              </button>
            </div>
          )}
        <div className="md:flex md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Accommodation</h1>
            <p className="mt-1 text-gray-500">Find the perfect room or roommate.</p>
          </div>

          <div className="mt-4 md:mt-0 flex p-1 bg-white rounded-xl shadow-sm border border-gray-200">
            <button
              onClick={() => setActiveTab('rooms')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'rooms' ? 'bg-primary-600 text-white shadow' : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              🏠 Find Rooms
            </button>
            <button
              onClick={() => setActiveTab('roommates')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'roommates' ? 'bg-primary-600 text-white shadow' : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              👥 Find Roommates
            </button>
          </div>
        </div>

        {activeTab === 'rooms' && (
          <>
            {/* Enhanced Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Rooms</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Price Range */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Price Range (₹/month)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={filters.minRent}
                      onChange={(e) => setFilters({ ...filters, minRent: e.target.value })}
                      className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={filters.maxRent}
                      onChange={(e) => setFilters({ ...filters, maxRent: e.target.value })}
                      className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
                    />
                  </div>
                </div>

                {/* Distance */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Max Distance (km)</label>
                  <input
                    type="number"
                    placeholder="e.g., 5"
                    value={filters.maxDistance}
                    onChange={(e) => setFilters({ ...filters, maxDistance: e.target.value })}
                    className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
                  />
                </div>

                {/* Location */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Location / Area</label>
                  <input
                    type="text"
                    placeholder="Search location..."
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                    className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
                  />
                </div>

                {/* Property Type */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Property Type</label>
                  <select
                    value={filters.propertyType}
                    onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })}
                    className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="1RK">1RK</option>
                    <option value="1BHK">1BHK</option>
                    <option value="2BHK">2BHK</option>
                    <option value="3BHK">3BHK</option>
                  </select>
                </div>

                {/* Furnishing */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Furnishing</label>
                  <select
                    value={filters.furnishing}
                    onChange={(e) => setFilters({ ...filters, furnishing: e.target.value })}
                    className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
                  >
                    <option value="">All Types</option>
                    <option value="unfurnished">Unfurnished</option>
                    <option value="semi-furnished">Semi-Furnished</option>
                    <option value="fully-furnished">Fully-Furnished</option>
                  </select>
                </div>

                {/* Gender Preference */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Gender Preference</label>
                  <select
                    value={filters.genderPreference}
                    onChange={(e) => setFilters({ ...filters, genderPreference: e.target.value })}
                    className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
                  >
                    <option value="">Any</option>
                    <option value="male">Male Only</option>
                    <option value="female">Female Only</option>
                  </select>
                </div>

                {/* Clear Filters Button */}
                <div className="flex items-end">
                  <button
                    onClick={() => setFilters({
                      minRent: '',
                      maxRent: '',
                      maxDistance: '',
                      location: '',
                      propertyType: '',
                      furnishing: '',
                      genderPreference: '',
                      amenities: [],
                    })}
                    className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium text-sm transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>

              {/* Results Count */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Showing {filteredRooms.length} of {rooms.length} rooms
                  {(filters.minRent || filters.maxRent || filters.maxDistance || filters.location || filters.propertyType || filters.furnishing || filters.genderPreference) && (
                    <span className="ml-2 text-primary-600 font-medium">(filtered)</span>
                  )}
                </p>
              </div>
            </div>

            {filteredRooms.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
                <p className="text-gray-500 text-lg">
                  {rooms.length === 0 ? 'No rooms listed yet.' : 'No rooms match your filters.'}
                </p>
                {rooms.length > 0 && (
                  <button
                    onClick={() => setFilters({
                      minRent: '',
                      maxRent: '',
                      maxDistance: '',
                      location: '',
                      propertyType: '',
                      furnishing: '',
                      genderPreference: '',
                      amenities: [],
                    })}
                    className="mt-3 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredRooms.map(room => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'roommates' && (
          <>
            {/* Roommate Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Filter Roommates</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Max Budget (₹/month)</label>
                  <input
                    type="number"
                    placeholder="e.g., 15000"
                    value={roommateFilters.maxBudget}
                    onChange={(e) => setRoommateFilters({ ...roommateFilters, maxBudget: e.target.value })}
                    className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Gender</label>
                  <select
                    value={roommateFilters.gender}
                    onChange={(e) => setRoommateFilters({ ...roommateFilters, gender: e.target.value })}
                    className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
                  >
                    <option value="">Any</option>
                    <option value="male">Boys</option>
                    <option value="female">Girls</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Location</label>
                  <input
                    type="text"
                    placeholder="Search location..."
                    value={roommateFilters.location}
                    onChange={(e) => setRoommateFilters({ ...roommateFilters, location: e.target.value })}
                    className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
                  />
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  Showing {filteredRoommates.length} of {roommates.length} roommates
                  {(roommateFilters.maxBudget || roommateFilters.gender || roommateFilters.location) && (
                    <span className="ml-2 text-primary-600 font-medium">(filtered)</span>
                  )}
                </p>
              </div>
            </div>

            {/* Add Roommate Request Section */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">👥 Looking for a Roommate?</h2>
              <AddRoommateForm onSuccess={fetchRoommates} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRoommates.length === 0 ? (
                <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
                  <div className="text-6xl mb-4">👥</div>
                  <p className="text-gray-500 text-lg">
                    {roommates.length === 0 ? 'No roommate requests yet. Be the first to add yours!' : 'No roommates match your filters.'}
                  </p>
                  {roommates.length > 0 && (
                    <button
                      onClick={() => setRoommateFilters({ maxBudget: '', gender: '', location: '' })}
                      className="mt-3 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                filteredRoommates.map((roommate) => (
                  <div key={roommate.id} className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 flex flex-col items-center text-center">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center mb-4 ring-4 ring-primary-50 text-4xl overflow-hidden">
                      {roommate.image_url ? (
                        <img src={roommate.image_url} alt={roommate.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <div className="w-full h-full rounded-full flex items-center justify-center text-4xl">
                          {roommate.gender === 'male' ? '👨' : roommate.gender === 'female' ? '👩' : '👤'}
                        </div>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{roommate.name}</h3>
                    <p className="text-gray-500 text-sm">{roommate.location}</p>
                    
                    {/* Gender Badge */}
                    <div className="mt-2 mb-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                        roommate.gender === 'male' ? 'bg-blue-100 text-blue-800 border border-blue-200' : 
                        roommate.gender === 'female' ? 'bg-pink-100 text-pink-800 border border-pink-200' : 
                        'bg-gray-100 text-gray-800 border border-gray-200'
                      }`}>
                        {roommate.gender === 'male' ? '👨 Boys' : roommate.gender === 'female' ? '👩 Girls' : '👤 Any'}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap justify-center gap-2 mb-4">
                      <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">₹{roommate.budget}</span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600 line-clamp-2">&ldquo;{roommate.preferences}&rdquo;</p>
                    <a
                      href={`tel:${roommate.contact}`}
                      className="mt-6 w-full bg-primary-600 text-white py-2 rounded-xl font-semibold shadow hover:bg-primary-700 transition-colors text-center block"
                    >
                      📞 Connect
                    </a>
                  </div>
                ))
              )}
            </div>
          </>
        )}
        </main>
      </div>
    </ErrorBoundary>
  );
}
