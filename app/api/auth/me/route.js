import { NextResponse } from 'next/server';

export async function GET(request) {
  // 1. Get the secure cookie
  const sessionCookie = request.cookies.get('admin_session');

  if (!sessionCookie) {
    return NextResponse.json({ error: 'Not logged in' }, { status: 401 });
  }

  try {
    // 2. The cookie contains the user data (Name & Role)
    // We just need to read it and send it back to the dashboard
    // Note: If you stored it as a stringified JSON, we parse it.
    // If it's raw object, we might need to handle it differently, 
    // but based on previous steps we did JSON.stringify.
    const userData = JSON.parse(sessionCookie.value);
    
    return NextResponse.json({ user: userData });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  }
}