import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface LaundryFilters {
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  available?: boolean;
  timeSlot?: 'morning' | 'afternoon' | 'evening';
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const filters: LaundryFilters = {
      minPrice: searchParams.get('minPrice') ? parseInt(searchParams.get('minPrice')!) : undefined,
      maxPrice: searchParams.get('maxPrice') ? parseInt(searchParams.get('maxPrice')!) : undefined,
      location: searchParams.get('location') || undefined,
      available: searchParams.get('available') ? searchParams.get('available') === 'true' : undefined,
      timeSlot: (searchParams.get('timeSlot') as 'morning' | 'afternoon' | 'evening') || undefined,
    };

    let query = supabase
      .from('services')
      .select('*')
      .eq('service_type', 'laundry');

    // Apply filters
    if (filters.minPrice) {
      query = query.gte('price', filters.minPrice);
    }
    if (filters.maxPrice) {
      query = query.lte('price', filters.maxPrice);
    }
    if (filters.available !== undefined) {
      query = query.eq('available', filters.available);
    }
    if (filters.location) {
      query = query.or(`name.ilike.%${filters.location}%,description.ilike.%${filters.location}%,address.ilike.%${filters.location}%`);
    }
    if (filters.timeSlot) {
      query = query.eq(`time_${filters.timeSlot}`, true);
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
      { error: error.message || 'Failed to fetch laundry services' },
      { status: 500 }
    );
  }
}