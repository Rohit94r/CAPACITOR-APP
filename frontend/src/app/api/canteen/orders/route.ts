import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendOrderWhatsApp } from '@/lib/whatsapp';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const { user_id, canteen_id, items, total_price, payment_id, customer_name, mobile, delivery_address } = await request.json();

    if (!user_id || !canteen_id || !items || !total_price) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create order
    const { data: order, error } = await supabase
      .from('canteen_orders')
      .insert({
        user_id,
        canteen_id,
        items,
        total_price,
        payment_id,
        customer_name,
        mobile,
        delivery_address,
        status: 'preparing'
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Get canteen name
    const { data: canteen } = await supabase
      .from('canteens')
      .select('name')
      .eq('id', canteen_id)
      .single();

    // Send WhatsApp notifications
    if (customer_name && mobile) {
      await sendOrderWhatsApp(mobile, {
        ...order,
        canteen_name: canteen?.name || 'Canteen',
        items,
        total_price
      });
      
      // Notify canteen owner
      await sendOrderWhatsApp('8459262203', {
        ...order,
        canteen_name: canteen?.name || 'Canteen',
        items,
        total_price,
        status: 'NEW ORDER'
      });
    }

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

