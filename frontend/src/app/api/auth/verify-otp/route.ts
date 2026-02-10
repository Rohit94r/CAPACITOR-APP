import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const verificationStore = new Map<string, { otp: string; expires: number; name: string; collegeId: string; email: string }>();

export async function POST(request: NextRequest) {
  try {
    const { action, name, collegeId, collegeEmail, otp } = await request.json();

    if (action === 'send') {
      if (!name || !collegeId || !collegeEmail) {
        return NextResponse.json({ success: false, message: 'All fields required' }, { status: 400 });
      }

      const domain = '@atharvacoe.ac.in';
      if (!collegeEmail.toLowerCase().endsWith(domain)) {
        return NextResponse.json({ success: false, message: `Email must end with ${domain}` }, { status: 400 });
      }

      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
      const expires = Date.now() + 10 * 60 * 1000;

      verificationStore.set(collegeEmail, { otp: generatedOtp, expires, name, collegeId, email: collegeEmail });

      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.GMAIL_USER,
          pass: process.env.GMAIL_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.GMAIL_USER,
        to: collegeEmail,
        subject: 'Roomezes - College Email Verification',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>College Email Verification</h2>
            <p>Hello ${name},</p>
            <p>Your verification OTP is: <strong style="font-size: 24px; color: #4F46E5;">${generatedOtp}</strong></p>
            <p>College ID: ${collegeId}</p>
            <p>This code will expire in 10 minutes.</p>
          </div>
        `,
      });

      return NextResponse.json({ success: true, message: 'OTP sent to college email' });
    }

    if (action === 'verify') {
      if (!collegeEmail || !otp) {
        return NextResponse.json({ success: false, message: 'Email and OTP required' }, { status: 400 });
      }

      const stored = verificationStore.get(collegeEmail);

      if (!stored) {
        return NextResponse.json({ success: false, message: 'Verification session not found' }, { status: 400 });
      }

      if (Date.now() > stored.expires) {
        verificationStore.delete(collegeEmail);
        return NextResponse.json({ success: false, message: 'OTP expired' }, { status: 400 });
      }

      if (stored.otp !== otp) {
        return NextResponse.json({ success: false, message: 'Invalid OTP' }, { status: 400 });
      }

      const authHeader = request.headers.get('authorization');
      const token = authHeader?.replace('Bearer ', '');

      if (token) {
        const { data: { user } } = await supabase.auth.getUser(token);
        
        if (user) {
          console.log('Updating profile for user:', user.id);
          
          // Use RPC function to bypass RLS
          const { data: rpcData, error: rpcError } = await supabase.rpc('update_user_verification', {
            p_user_id: user.id,
            p_name: stored.name,
            p_college_email: stored.email,
            p_college_id: stored.collegeId
          });

          console.log('RPC update result:', { data: rpcData, error: rpcError });
          
          if (rpcError) {
            console.error('Failed to update profile:', rpcError);
            return NextResponse.json({ success: false, message: 'Failed to update profile: ' + rpcError.message }, { status: 500 });
          }
          
          // Verify the update
          const { data: verifyData } = await supabase
            .from('profiles')
            .select('is_verified, college_email')
            .eq('id', user.id)
            .single();
          
          console.log('Verification check after update:', verifyData);
        }
      }

      verificationStore.delete(collegeEmail);
      return NextResponse.json({ success: true, message: 'Verification successful' });
    }

    return NextResponse.json({ success: false, message: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('Verification error:', error);
    return NextResponse.json({ success: false, message: error.message || 'Verification failed' }, { status: 500 });
  }
}
