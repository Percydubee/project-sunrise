import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

export async function POST(req) {
  try {
    const { id, transcript, status } = await req.json();

    // Initialize clients INSIDE the handler to ensure env variables are loaded
    const resend = new Resend(process.env.RESEND_API_KEY);
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    // 1. Update the Database
    const { error: dbError } = await supabase
      .from('clients')
      .update({ transcript: transcript }) 
      .eq('id', id);

    if (dbError) throw dbError;

    // 2. Email Notification
    if (status === 'closed') {
      const { data: client } = await supabase
        .from('clients')
        .select('first_name, last_name, phone, region')
        .eq('id', id)
        .single();

      const clientName = client ? `${client.first_name} ${client.last_name}` : "New Client";

      await resend.emails.send({
        from: 'Project Sunrise <intake@theprojectsunrise.org>',
        to: ['projects@theprojectsunrise.org'],
        reply_to: 'projects@theprojectsunrise.org',
        subject: `[New Case] ${clientName} - Intake Complete`,
        html: `<h3>New Intake Received</h3>
               <p><strong>Client:</strong> ${clientName}</p>
               <div style="background:#f4f4f5; padding:15px; border-radius:10px;">
                 ${transcript.map(m => `<p><b>${m.role}:</b> ${m.text || m.content}</p>`).join('')}
               </div>`
      });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("BACKEND ERROR:", err.message);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}