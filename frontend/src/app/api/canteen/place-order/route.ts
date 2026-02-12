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

    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    let userId = null;

    if (token) {
      const { data: { user } } = await supabase.auth.getUser(token);
      userId = user?.id;
    }

    console.log('Saving order:', { studentName, canteenName, items, totalAmount, paymentId, userId });

    const { data, error } = await supabase.from('canteen_orders').insert({
      user_id: userId,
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
