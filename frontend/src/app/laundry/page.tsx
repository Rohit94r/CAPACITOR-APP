'use client';

import { useState, useEffect } from 'react';
import { laundryAPI } from '@/lib/supabaseAPI';
import GlobalFilter from '@/components/GlobalFilter';

interface PricingItem {
    item: string;
    price: number;
}

interface LaundryShop {
    id: string;
    name: string;
    description: string;
    price: number; // Base price or min price
    image_url?: string;
    image?: string; // Legacy
    available: boolean;
    pricing_details?: Array<{item: string; price: number}>; // JSONB
    phone?: string;
    address?: string;
    location_url?: string;
    time_morning?: boolean;
    time_afternoon?: boolean;
    time_evening?: boolean;
    start_time?: string;
    end_time?: string;
}

export default function LaundryPage() {
    const [shops, setShops] = useState<LaundryShop[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedShop, setSelectedShop] = useState<LaundryShop | null>(null);
    const [filters, setFilters] = useState({
        minPrice: '',
        maxPrice: '',
        maxDistance: '',
        location: '',
        availability: '',
    });

    // Filter shops based on current filters
    const filteredShops = shops.filter(shop => {
        if (filters.minPrice && shop.price < parseInt(filters.minPrice)) return false;
        if (filters.maxPrice && shop.price > parseInt(filters.maxPrice)) return false;
        if (filters.location && !shop.name.toLowerCase().includes(filters.location.toLowerCase()) && 
            !shop.description?.toLowerCase().includes(filters.location.toLowerCase())) return false;
        if (filters.availability === 'available' && !shop.available) return false;
        if (filters.availability === 'unavailable' && shop.available) return false;
        return true;
    });

    useEffect(() => {
        fetchShops();
    }, []);

    const fetchShops = async () => {
        try {
            const response = await laundryAPI.getAllShops();
            setShops(response.data.data);
        } catch (error) {
            console.error('Error fetching laundry shops:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen pb-20 lg:pb-0">
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-10 text-center">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
                        🧺 Laundry Services
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Professional pickup & delivery. Schedule a wash in seconds.
                    </p>
                </div>

                <GlobalFilter
                    config={{
                        showPrice: true,
                        showLocation: true,
                        showAvailability: true,
                        priceLabel: 'Price Range (₹)'
                    }}
                    filters={filters}
                    onFiltersChange={setFilters}
                    resultCount={filteredShops.length}
                    totalCount={shops.length}
                />

                {filteredShops.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-dashed border-gray-300">
                        <p className="text-gray-500 text-xl font-medium">No laundry shops available nearby.</p>
                        <p className="text-gray-400 mt-2">Please check back later.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredShops.map((shop) => (
                            <div key={shop.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group border border-gray-100">
                                <div className="h-48 overflow-hidden relative bg-blue-50">
                                    {(shop.image_url || shop.image) ? (
                                        <img src={shop.image_url || shop.image} alt={shop.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-6xl">👕</div>
                                    )}
                                </div>

                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{shop.name}</h3>
                                    <p className="text-gray-600 mb-3 text-sm line-clamp-2">{shop.description}</p>

                                    {/* Time Availability */}
                                    {(shop.time_morning || shop.time_afternoon || shop.time_evening || (shop.start_time && shop.end_time)) && (
                                        <div className="mb-3">
                                            <div className="text-xs font-medium text-gray-700 mb-1">Available:</div>
                                            <div className="flex flex-wrap gap-1">
                                                {shop.time_morning && (
                                                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium">Morning</span>
                                                )}
                                                {shop.time_afternoon && (
                                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">Afternoon</span>
                                                )}
                                                {shop.time_evening && (
                                                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">Evening</span>
                                                )}
                                                {(shop.start_time && shop.end_time) && (
                                                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                                                        {shop.start_time} - {shop.end_time}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Contact Info */}
                                    {shop.phone && (
                                        <div className="mb-3">
                                            <a 
                                                href={`tel:${shop.phone}`}
                                                className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                                            >
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21L8.5 10.5a11.086 11.086 0 004.5 4.5l1.113-1.724a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                </svg>
                                                {shop.phone}
                                            </a>
                                        </div>
                                    )}

                                    <div className="flex flex-col space-y-3">
                                        <button
                                            onClick={() => setSelectedShop(shop)}
                                            className="w-full py-2.5 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center"
                                        >
                                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                                            View Details
                                        </button>

                                        {shop.location_url ? (
                                            <a
                                                href={shop.location_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-sm shadow-md transition-colors active:scale-95 text-center"
                                            >
                                                📍 View Location
                                            </a>
                                        ) : (
                                            <button className="w-full py-2.5 px-4 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold text-sm shadow-md transition-colors active:scale-95">
                                                Book Pickup
                                            </button>
                                        )}

                                        {shop.phone && (
                                            <a
                                                href={`tel:${shop.phone}`}
                                                className="w-full py-2.5 px-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-sm shadow-md transition-colors active:scale-95 text-center flex items-center justify-center"
                                            >
                                                📞 Book Pickup
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Pricing Modal */}
            {selectedShop && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col animate-slideUp">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                            <h3 className="text-xl font-bold text-gray-900">{selectedShop.name} Pricing</h3>
                            <button
                                onClick={() => setSelectedShop(null)}
                                className="p-2 bg-white rounded-full hover:bg-gray-200 shadow-sm transition-colors"
                            >
                                <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto">
                            {/* Contact Information */}
                            {selectedShop.phone && (
                                <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                                    <div className="text-sm font-medium text-blue-900 mb-2">Contact Information</div>
                                    <a 
                                        href={`tel:${selectedShop.phone}`}
                                        className="inline-flex items-center text-blue-700 hover:text-blue-800 font-medium"
                                    >
                                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21L8.5 10.5a11.086 11.086 0 004.5 4.5l1.113-1.724a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        {selectedShop.phone}
                                    </a>
                                </div>
                            )}

                            {/* Time Availability */}
                            {(selectedShop.time_morning || selectedShop.time_afternoon || selectedShop.time_evening || (selectedShop.start_time && selectedShop.end_time)) && (
                                <div className="mb-4 p-3 bg-green-50 rounded-lg">
                                    <div className="text-sm font-medium text-green-900 mb-2">Available Hours</div>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedShop.time_morning && (
                                            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">Morning (6 AM - 12 PM)</span>
                                        )}
                                        {selectedShop.time_afternoon && (
                                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">Afternoon (12 PM - 6 PM)</span>
                                        )}
                                        {selectedShop.time_evening && (
                                            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">Evening (6 PM - 10 PM)</span>
                                        )}
                                        {(selectedShop.start_time && selectedShop.end_time) && (
                                            <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                                                Custom: {selectedShop.start_time} - {selectedShop.end_time}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Pricing Details */}
                            {selectedShop.pricing_details && selectedShop.pricing_details.length > 0 ? (
                                <div className="mb-4">
                                    <div className="text-sm font-medium text-gray-900 mb-3">Pricing Details</div>
                                    <table className="w-full">
                                        <thead className="bg-gray-50 text-gray-500 text-xs uppercase font-bold tracking-wider">
                                            <tr>
                                                <th className="px-4 py-2 text-left rounded-l-lg">Service / Item</th>
                                                <th className="px-4 py-2 text-right rounded-r-lg">Price</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {selectedShop.pricing_details.map((item, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-3 text-gray-800 font-medium">{item.item}</td>
                                                    <td className="px-4 py-3 text-right text-primary-600 font-bold">₹{item.price}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-500 mb-4">
                                    <p>Pricing details not available online.</p>
                                    <p className="text-sm mt-2">Please call {selectedShop.phone || 'us'} for rates.</p>
                                </div>
                            )}

                            {/* Address */}
                            {selectedShop.address && (
                                <div className="pt-4 border-t border-gray-100 text-sm text-gray-500">
                                    <span className="font-semibold block mb-1 text-gray-700">Address:</span>
                                    {selectedShop.address}
                                    {selectedShop.location_url && (
                                        <div className="mt-2">
                                            <a
                                                href={selectedShop.location_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium text-sm"
                                            >
                                                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                View on Google Maps
                                            </a>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-gray-100 bg-gray-50">
                            <button
                                onClick={() => setSelectedShop(null)}
                                className="w-full bg-gray-900 text-white py-3 rounded-xl font-bold shadow hover:bg-gray-800 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
