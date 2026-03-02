import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// 1. Initialize Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(request) {
  try {
    const body = await request.json();
    const { password } = body;

    console.log("------------------------------------------------");
    console.log("🔐 NEW DATABASE LOGIN ATTEMPT");
    console.log("👉 User Typed:", password);

    // 2. CHECK DATABASE (Staff Table)
    // We look for a row where 'access_key' matches exactly
    const { data: staffMember, error } = await supabase
      .from('staff')
      .select('*')
      .eq('access_key', password)
      .single();

    if (error || !staffMember) {
      console.log("❌ REJECTED: Key not found in 'staff' table.");
      return NextResponse.json({ success: false }, { status: 401 });
    }

    // 3. SUCCESS
    console.log(`✅ ACCEPTED: Welcome ${staffMember.name} (${staffMember.role})`);

    const response = NextResponse.json({ 
      success: true, 
      user: { name: staffMember.name, role: staffMember.role } 
    });

    // 4. Set Session Cookie
    response.cookies.set('admin_session', JSON.stringify({ 
      name: staffMember.name, 
      role: staffMember.role 
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 60 * 60 * 24, 
      path: '/',
    });

    return response;

  } catch (error) {
    console.error("🔥 ERROR:", error);
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}