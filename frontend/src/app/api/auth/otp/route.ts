import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

const otpStore = new Map<string, { otp: string; expires: number; type: 'email' | 'phone' }>();

export async function POST(request: NextRequest) {
  try {
    const { identifier, type } = await request.json();

    if (!identifier || !type) {
      return NextResponse.json({ success: false, message: 'Missing required fields' }, { status: 400 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000;

    otpStore.set(identifier, { otp, expires, type });

    if (type === 'email') {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.GMAIL_USER,
        to: identifier,
        subject: 'Roomezes - Your OTP Code',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Your OTP Code</h2>
            <p>Your OTP code is: <strong style="font-size: 24px; color: #4F46E5;">${otp}</strong></p>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this code, please ignore this email.</p>
          </div>
        `,
      });
    } else if (type === 'phone') {
      const accountSid = process.env.TWILIO_ACCOUNT_SID;
      const authToken = process.env.TWILIO_AUTH_TOKEN;
      const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

      if (accountSid && authToken && twilioPhone) {
        const twilio = require('twilio');
        const client = twilio(accountSid, authToken);

        await client.messages.create({
          body: `Your Roomezes OTP code is: ${otp}. Valid for 10 minutes.`,
          from: twilioPhone,
          to: identifier,
        });
      } else {
        console.log(`OTP for ${identifier}: ${otp}`);
      }
    }

    return NextResponse.json({ success: true, message: 'OTP sent successfully' });
  } catch (error: any) {
    console.error('OTP send error:', error);
    return NextResponse.json({ success: false, message: error.message || 'Failed to send OTP' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const identifier = searchParams.get('identifier');
  const otp = searchParams.get('otp');

  if (!identifier || !otp) {
    return NextResponse.json({ success: false, message: 'Missing parameters' }, { status: 400 });
  }

  const stored = otpStore.get(identifier);

  if (!stored) {
    return NextResponse.json({ success: false, message: 'OTP not found or expired' }, { status: 400 });
  }

  if (Date.now() > stored.expires) {
    otpStore.delete(identifier);
    return NextResponse.json({ success: false, message: 'OTP expired' }, { status: 400 });
  }

  if (stored.otp !== otp) {
    return NextResponse.json({ success: false, message: 'Invalid OTP' }, { status: 400 });
  }

  otpStore.delete(identifier);
  return NextResponse.json({ success: true, message: 'OTP verified successfully' });
}
