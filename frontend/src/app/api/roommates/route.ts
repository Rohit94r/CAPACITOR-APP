import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

interface RoommateFilters {
  maxBudget?: number;
  gender?: string;
  location?: string;
  available?: boolean;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    const filters: RoommateFilters = {
      maxBudget: searchParams.get('maxBudget') ? parseInt(searchParams.get('maxBudget')!) : undefined,
      gender: searchParams.get('gender') || undefined,
      location: searchParams.get('location') || undefined,
      available: searchParams.get('available') ? searchParams.get('available') === 'true' : undefined,
    };

    let query = supabase
      .from('roommates_admin')
      .select('*');

    // Apply filters
    if (filters.maxBudget) {
      query = query.lte('budget', filters.maxBudget);
    }
    if (filters.gender && filters.gender !== 'any') {
      query = query.eq('gender', filters.gender);
    }
    if (filters.available !== undefined) {
      query = query.eq('available', filters.available);
    }
    if (filters.location) {
      query = query.or(`location.ilike.%${filters.location}%,preferences.ilike.%${filters.location}%`);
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
      { error: error.message || 'Failed to fetch roommates' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { name, gender, budget, location, preferences, contact, image_url, available = true } = body;

    if (!name || !contact) {
      return NextResponse.json(
        { error: 'Name and contact are required' },
        { status: 400 }
      );
    }

    // Validate phone number
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(contact.replace(/\D/g, ''))) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit phone number' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('roommates_admin')
      .insert({
        name: name.trim(),
        gender: gender || 'any',
        budget: budget ? parseInt(budget) : null,
        location: location?.trim(),
        preferences: preferences?.trim(),
        contact: contact.replace(/\D/g, ''),
        image_url,
        available
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, data });

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to create roommate listing' },
      { status: 500 }
    );
  }
}