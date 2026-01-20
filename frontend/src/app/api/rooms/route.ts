import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface RoomFilters {
  minRent?: number;
  maxRent?: number;
  maxDistance?: number;
  location?: string;
  propertyType?: string;
  furnishing?: string;
  genderPreference?: string;
  available?: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse filters from query parameters
    const filters: RoomFilters = {
      minRent: searchParams.get('minRent') ? parseInt(searchParams.get('minRent')!) : undefined,
      maxRent: searchParams.get('maxRent') ? parseInt(searchParams.get('maxRent')!) : undefined,
      maxDistance: searchParams.get('maxDistance') ? parseFloat(searchParams.get('maxDistance')!) : undefined,
      location: searchParams.get('location') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      furnishing: searchParams.get('furnishing') || undefined,
      genderPreference: searchParams.get('genderPreference') || undefined,
      available: searchParams.get('available') ? searchParams.get('available') === 'true' : undefined,
    };

    let query = supabase
      .from('rooms')
      .select(`
        *,
        profiles(name)
      `);

    // Apply filters
    if (filters.minRent) {
      query = query.gte('rent', filters.minRent);
    }
    if (filters.maxRent) {
      query = query.lte('rent', filters.maxRent);
    }
    if (filters.maxDistance) {
      query = query.lte('distance_km', filters.maxDistance);
    }
    if (filters.propertyType) {
      query = query.eq('property_type', filters.propertyType);
    }
    if (filters.furnishing) {
      query = query.eq('furnishing', filters.furnishing);
    }
    if (filters.genderPreference) {
      query = query.or(`gender_preference.eq.${filters.genderPreference},gender_preference.eq.any`);
    }
    if (filters.available !== undefined) {
      query = query.eq('available', filters.available);
    }
    if (filters.location) {
      query = query.or(`title.ilike.%${filters.location}%,description.ilike.%${filters.location}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data,
      count: data.length,
      filters: filters
    });

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to fetch rooms' },
      { status: 500 }
    );
  }
}