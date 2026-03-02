import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Initialize Supabase (Admin Context)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(request) {
  try {
    const body = await request.json();
    
    // 1. Destructure the data, INCLUDING the transcript
    const { name, phone, region, transcript } = body;

    // 2. Basic Validation
    if (!name || !phone) {
      return NextResponse.json({ error: "Missing Name or Phone" }, { status: 400 });
    }

    // 3. Name Parsing (Split "Percy Dube" into "Percy" and "Dube")
    const nameParts = name.trim().split(' ');
    const first_name = nameParts[0];
    const last_name = nameParts.slice(1).join(' ') || ''; // Handles "Dube" or "Van Der Merwe"

    // 4. Insert into Supabase
    const { data, error } = await supabase
      .from('clients')
      .insert({
        first_name,
        last_name,
        phone,
        region: region || 'metro', // Default to metro if missing
        status: 'intake',
        transcript: transcript || [] // <--- SAVE THE CHAT HISTORY HERE
      })
      .select();

    if (error) {
      console.error("Supabase Error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });

  } catch (error) {
    console.error("Server Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}