'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { roommatesAPI } from '../../lib/api';

interface Roommate {
  id: string;
  name: string;
  gender: string; // keep string because backend can send anything
  budget: number;
  location: string;
  preferences: string;
  contact: string;
  image_url?: string;
  available: boolean;
  owner_id: string;
  created_at: string;
}

/* ===================== GENDER NORMALIZER ===================== */

const normalizeGender = (gender: string): 'male' | 'female' | 'any' => {
  const value = gender?.toLowerCase();

  if (value === 'male' || value === 'boy' || value === 'm') return 'male';
  if (value === 'female' || value === 'girl' || value === 'f') return 'female';

  return 'any';
};

/* ===================== HELPERS ===================== */

const getAvatarEmoji = (gender: string) => {
  const g = normalizeGender(gender);
  if (g === 'male') return '👨‍💼';
  if (g === 'female') return '👩‍💼';
  return '🧑‍💼';
};

const getAvatarBg = (gender: string) => {
  const g = normalizeGender(gender);
  if (g === 'male') return 'from-blue-100 to-blue-200 text-blue-700';
  if (g === 'female') return 'from-pink-100 to-pink-200 text-pink-700';
  return 'from-gray-100 to-gray-200 text-gray-700';
};

const genderEmoji = (gender: string) => {
  const g = normalizeGender(gender);
  if (g === 'male') return '👨';
  if (g === 'female') return '👩';
  return '👤';
};

const genderColor = (gender: string) => {
  const g = normalizeGender(gender);
  if (g === 'male') return 'bg-blue-100 text-blue-700';
  if (g === 'female') return 'bg-pink-100 text-pink-700';
  return 'bg-gray-100 text-gray-700';
};

/* ===================== COMPONENT ===================== */

export default function RoommatesPage() {
  const [roommates, setRoommates] = useState<Roommate[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [filterGender, setFilterGender] =
    useState<'all' | 'male' | 'female' | 'any'>('all');

  useEffect(() => {
    fetchRoommates();
  }, []);

  const fetchRoommates = async () => {
    try {
      const response = await roommatesAPI.getRoommates();
      const data = response.data.data || response.data || [];

      // ✅ Normalize gender once here
      const normalized = data.map((rm: Roommate) => ({
        ...rm,
        gender: normalizeGender(rm.gender),
      }));

      setRoommates(normalized);
    } catch (error) {
      console.error('Error fetching roommates:', error);
      setRoommates([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredRoommates =
    filterGender === 'all'
      ? roommates
      : roommates.filter((rm) => rm.gender === filterGender);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-semibold text-gray-700">
          Loading roommates...
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20 lg:pb-0">
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Find Your Roommate
          </h1>
          <p className="text-gray-600 mt-2">
            Browse available roommates and connect with them.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          {['all', 'male', 'female', 'any'].map((gender) => (
            <button
              key={gender}
              onClick={() => setFilterGender(gender as any)}
              className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                filterGender === gender
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {gender === 'all'
                ? '🔄 All'
                : gender === 'female'
                ? '👩 Female'
                : gender === 'male'
                ? '👨 Male'
                : '👤 Any'}
            </button>
          ))}
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRoommates.map((roommate) => (
            <div
              key={roommate.id}
              className="bg-white rounded-2xl shadow-md hover:shadow-xl transition"
            >
              {/* Image / Avatar */}
              {roommate.image_url ? (
                <Image
                  src={roommate.image_url}
                  alt={roommate.name}
                  width={800}
                  height={480}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div
                  className={`bg-gradient-to-br ${getAvatarBg(
                    roommate.gender
                  )} w-full h-48 flex items-center justify-center`}
                >
                  <span className="text-6xl">
                    {getAvatarEmoji(roommate.gender)}
                  </span>
                </div>
              )}

              <div className="p-5">
                {/* Name + Gender */}
                <div className="flex justify-between mb-3">
                  <h3 className="text-lg font-bold">{roommate.name}</h3>
                  <span
                    className={`px-2 py-1 rounded-lg text-xs font-semibold ${genderColor(
                      roommate.gender
                    )}`}
                  >
                    {genderEmoji(roommate.gender)} {roommate.gender}
                  </span>
                </div>

                {/* Budget */}
                <p className="font-bold text-primary-600 mb-2">
                  ₹{roommate.budget}/month
                </p>

                {/* Location */}
                {roommate.location && (
                  <p className="text-sm mb-2">📍 {roommate.location}</p>
                )}

                {/* Preferences */}
                {roommate.preferences && (
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                    {roommate.preferences}
                  </p>
                )}

                {/* Contact */}
                <button
                  onClick={() => {
                    const message = `Hi ${roommate.name}, I'm interested in being your roommate. Contact: ${roommate.contact}`;
                    window.location.href = `mailto:?subject=Roommate Inquiry&body=${encodeURIComponent(
                      message
                    )}`;
                  }}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white py-2 rounded-xl font-semibold"
                >
                  📞 Contact
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
