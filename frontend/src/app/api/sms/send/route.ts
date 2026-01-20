import { NextRequest, NextResponse } from 'next/server';
import twilio from 'twilio';

export async function POST(request: NextRequest) {
  try {
    const { phone, message, order_id, canteen } = await request.json();

    // Twilio configuration
    const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
    const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
    const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;
    
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
      console.log('Twilio credentials not configured, logging message:', message);
      return NextResponse.json({ success: true, method: 'logged' });
    }

    // Initialize Twilio client
    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

    // Send SMS via Twilio
    const twilioResponse = await client.messages.create({
      body: message,
      from: TWILIO_PHONE_NUMBER,
      to: phone
    });

    console.log('SMS sent successfully:', twilioResponse.sid);
    return NextResponse.json({ 
      success: true, 
      messageId: twilioResponse.sid,
      status: twilioResponse.status 
    });

  } catch (error: any) {
    console.error('Twilio SMS error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}