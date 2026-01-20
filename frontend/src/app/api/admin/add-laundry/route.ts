import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const { 
      name, 
      description, 
      price, 
      image_url, 
      images,
      phone, 
      address, 
      location_url,
      pricing_details,
      time_morning,
      time_afternoon,
      time_evening,
      start_time,
      end_time,
      owner_id
    } = await request.json();

    if (!name || !price || !owner_id) {
      return NextResponse.json({ error: 'Name, price, and owner_id are required' }, { status: 400 });
    }

    const { data, error } = await supabase
      .from('services')
      .insert({
        name,
        description,
        price: parseFloat(price),
        service_type: 'laundry',
        image_url,
        images: images || [],
        phone,
        address,
        location_url,
        pricing_details,
        time_morning: time_morning || false,
        time_afternoon: time_afternoon || false,
        time_evening: time_evening || false,
        start_time,
        end_time,
        available: true,
        owner_id
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// GET method to fetch all laundry services
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('service_type', 'laundry')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}