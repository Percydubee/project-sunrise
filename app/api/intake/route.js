import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

// Initialize Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, phone, region } = body;

    // 1. Validation
    if (!name || !phone) {
      return NextResponse.json({ error: "Name and Phone are required" }, { status: 400 });
    }

    // 2. Split Name (Frontend sends "Percy Dube", DB needs "Percy", "Dube")
    const nameParts = name.trim().split(' ');
    const first_name = nameParts[0];
    const last_name = nameParts.slice(1).join(' ') || '';

    // 3. Insert into Supabase
    const { data, error } = await supabase
      .from('clients')
      .insert([{
        first_name,
        last_name,
        phone,
        region: region || 'Metro',
        status: 'intake',
        transcript: [] // Start with empty chat
      }])
      .select();

    if (error) {
      console.error("Supabase Error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // 4. Return the new ID so the chat knows where to save messages
    return NextResponse.json({ success: true, clientId: data[0].id });

  } catch (error) {
    console.error("Server Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}