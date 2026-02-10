import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      console.log('No auth header');
      return NextResponse.json({ isVerified: false });
    }

    const token = authHeader.substring(7);
    const { data: { user } } = await supabase.auth.getUser(token);
    
    if (!user) {
      console.log('No user found');
      return NextResponse.json({ isVerified: false });
    }

    console.log('Checking verification for user:', user.id);

    const { data: profile, error } = await supabase
      .from('profiles')
      .select('is_verified')
      .eq('id', user.id)
      .single();

    console.log('Profile query result:', { profile, error });
    console.log('is_verified value:', profile?.is_verified);

    return NextResponse.json({ 
      isVerified: profile?.is_verified === true,
      skills: []
    });
  } catch (error) {
    console.error('Check verification error:', error);
    return NextResponse.json({ isVerified: false });
  }
}
