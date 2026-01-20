import { useState } from 'react';

interface FilterConfig {
  showPrice?: boolean;
  showDistance?: boolean;
  showLocation?: boolean;
  showGender?: boolean;
  showPropertyType?: boolean;
  showFurnishing?: boolean;
  showAvailability?: boolean;
  priceLabel?: string;
}

interface FilterState {
  minPrice?: string;
  maxPrice?: string;
  maxDistance?: string;
  location?: string;
  gender?: string;
  propertyType?: string;
  furnishing?: string;
  availability?: string;
}

interface GlobalFilterProps {
  config: FilterConfig;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  resultCount?: number;
  totalCount?: number;
}

export default function GlobalFilter({ 
  config, 
  filters, 
  onFiltersChange, 
  resultCount, 
  totalCount 
}: GlobalFilterProps) {
  const updateFilter = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({});
  };

  const hasActiveFilters = Object.values(filters).some(value => value && value !== '');

  return (
    <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Price Range */}
        {config.showPrice && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              {config.priceLabel || 'Price Range (₹)'}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice || ''}
                onChange={(e) => updateFilter('minPrice', e.target.value)}
                className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice || ''}
                onChange={(e) => updateFilter('maxPrice', e.target.value)}
                className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 text-sm"
              />
            </div>
          </div>
        )}

        {/* Distance */}
        {config.showDistance && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Max Distance (km)</label>
            <input
              type="number"
              placeholder="e.g., 5"
              value={filters.maxDistance || ''}
              onChange={(e) => updateFilter('maxDistance', e.target.value)}
              className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
            />
          </div>
        )}

        {/* Location */}
        {config.showLocation && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Location / Area</label>
            <input
              type="text"
              placeholder="Search location..."
              value={filters.location || ''}
              onChange={(e) => updateFilter('location', e.target.value)}
              className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
            />
          </div>
        )}

        {/* Gender */}
        {config.showGender && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Gender</label>
            <select
              value={filters.gender || ''}
              onChange={(e) => updateFilter('gender', e.target.value)}
              className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
            >
              <option value="">Any</option>
              <option value="male">Boys</option>
              <option value="female">Girls</option>
            </select>
          </div>
        )}

        {/* Property Type */}
        {config.showPropertyType && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Property Type</label>
            <select
              value={filters.propertyType || ''}
              onChange={(e) => updateFilter('propertyType', e.target.value)}
              className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
            >
              <option value="">All Types</option>
              <option value="1RK">1RK</option>
              <option value="1BHK">1BHK</option>
              <option value="2BHK">2BHK</option>
              <option value="3BHK">3BHK</option>
            </select>
          </div>
        )}

        {/* Furnishing */}
        {config.showFurnishing && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Furnishing</label>
            <select
              value={filters.furnishing || ''}
              onChange={(e) => updateFilter('furnishing', e.target.value)}
              className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
            >
              <option value="">All Types</option>
              <option value="unfurnished">Unfurnished</option>
              <option value="semi-furnished">Semi-Furnished</option>
              <option value="fully-furnished">Fully-Furnished</option>
            </select>
          </div>
        )}

        {/* Availability */}
        {config.showAvailability && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Availability</label>
            <select
              value={filters.availability || ''}
              onChange={(e) => updateFilter('availability', e.target.value)}
              className="border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 w-full text-sm"
            >
              <option value="">All</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
        )}

        {/* Clear Filters Button */}
        <div className="flex items-end">
          <button
            onClick={clearFilters}
            disabled={!hasActiveFilters}
            className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 text-gray-700 rounded-lg font-medium text-sm transition-colors"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Results Count */}
      {(resultCount !== undefined && totalCount !== undefined) && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Showing {resultCount} of {totalCount} results
            {hasActiveFilters && (
              <span className="ml-2 text-primary-600 font-medium">(filtered)</span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}