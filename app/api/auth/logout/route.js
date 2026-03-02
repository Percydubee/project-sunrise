import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ success: true });
  
  // 💥 DESTROY THE COOKIE
  response.cookies.delete('admin_session');
  
  return response;
}
