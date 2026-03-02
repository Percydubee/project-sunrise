import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Initialize Resend with your API key from .env.local
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req) {
  try {
    const body = await req.json();
    const { to, firstName } = body;

    // 🎨 The Branded HTML Email Template
    const htmlContent = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; border: 1px solid #f3f4f6; border-radius: 16px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
        
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #ea580c; margin: 0; letter-spacing: 3px; text-transform: uppercase; font-size: 18px;">Project Sunrise</h2>
          <p style="color: #9ca3af; font-size: 10px; text-transform: uppercase; letter-spacing: 2px; margin-top: 6px;">Secure Clinical Communication</p>
        </div>

        <div style="background-color: #fafafa; padding: 30px; border-radius: 12px; border: 1px solid #f3f4f6;">
          <p style="font-size: 16px; color: #111827; font-weight: bold; margin-top: 0;">Hi ${firstName},</p>
          <p style="font-size: 14px; color: #4b5563; line-height: 1.6;">
            Thank you for reaching out to the Project Sunrise team. Your secure intake file has been successfully received and reviewed by our clinical staff.
          </p>
          <p style="font-size: 14px; color: #4b5563; line-height: 1.6;">
            A dedicated case manager will be in touch with you shortly to discuss your next steps and ongoing support plan.
          </p>
          
          <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin-top: 24px; border-radius: 4px;">
            <p style="font-size: 12px; color: #991b1b; margin: 0; font-weight: bold;">CRITICAL SUPPORT</p>
            <p style="font-size: 12px; color: #7f1d1d; margin: 4px 0 0 0;">If you require immediate assistance, please call Lifeline immediately at <strong>13 11 14</strong>.</p>
          </div>
        </div>

        <div style="margin-top: 30px; border-top: 1px solid #f3f4f6; padding-top: 20px; text-align: center;">
          <p style="color: #d1d5db; font-size: 10px; margin: 0; text-transform: uppercase; letter-spacing: 1px;">© 2026 Project Sunrise Initiative</p>
          <p style="color: #d1d5db; font-size: 10px; margin: 4px 0 0 0; text-transform: uppercase; letter-spacing: 1px;">Victoria, Australia</p>
        </div>
      </div>
    `;

    // 🚀 Send the email via Resend
    const { data, error } = await resend.emails.send({
      from: 'Project Sunrise <helpdesk@theprojectsunrise.org>', // Free tier forces this sender address
      to: [to], 
      subject: 'Secure Follow-up from Project Sunrise',
      html: htmlContent,
    });

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, data });

  } catch (error) {
    return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
  }
}