import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentName, studentPhone, canteenName, items, totalAmount, paymentId } = body;

    await supabase.from('canteen_orders').insert({
      student_name: studentName,
      student_phone: studentPhone,
      canteen_name: canteenName,
      items,
      total_amount: totalAmount,
      payment_id: paymentId,
      status: 'paid',
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Order placement error:', error);
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
