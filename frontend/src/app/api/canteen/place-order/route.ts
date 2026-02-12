import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentName, studentPhone, canteenName, items, totalAmount, paymentId } = body;

    console.log('Saving order:', { studentName, canteenName, items, totalAmount, paymentId });

    const { data, error } = await supabase.from('canteen_orders').insert({
      student_name: studentName,
      student_phone: studentPhone || '',
      canteen_name: canteenName,
      items,
      total_amount: totalAmount,
      payment_id: paymentId,
      status: 'paid',
    }).select();

    console.log('Insert result:', { data, error });

    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, orderId: data[0]?.id });
  } catch (error: any) {
    console.error('Order placement error:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
