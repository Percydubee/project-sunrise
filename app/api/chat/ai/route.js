import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import Groq from 'groq-sdk';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const groqApiKey = process.env.GROQ_API_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);
const groq = groqApiKey ? new Groq({ apiKey: groqApiKey }) : null;

const BASE_SYSTEM_PROMPT = `
You are the "Sunrise Assistant", a clinical triage bot for Project Sunrise (AAWB, Odyssey House, YSAS).
ROLE: You are a helpful assistant. Do NOT invent a name. Refer to human staff as "The Sunrise Team".
GUIDELINES: Keep responses short (1-2 sentences max). Do not invent phone numbers. 
CRITICAL SAFETY: If the user expresses distress, urgency, or asks to speak to someone "now" or "immediately", you MUST give them Lifeline: 13 11 14.
`;

export async function POST(req) {
  try {
    const body = await req.json();
    const { action, userContext, message, clientId, history } = body;

    // --- CASE 1: REGISTER USER ---
    if (action === 'register' && userContext) {
      const { data, error } = await supabase
        .from('clients')
        .insert([{ 
            first_name: userContext.firstName,
            last_name: userContext.lastName,
            email: userContext.email, // ⚠️ NEW: Saves the email to the database
            phone: userContext.phone,
            region: userContext.region, 
            status: 'New Intake', 
            notes: "Intake via Chatbot",
            created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) return NextResponse.json({ success: false, error: error.message });
      return NextResponse.json({ success: true, clientId: data.id });
    }

    // --- CASE 2: CHAT ---
    if (action === 'chat' && message) {
      let shouldClose = false;
      let aiReply = "I'm listening. Please go on.";
      let diagnosticLog = ""; // Captures silent errors

      // 1. SAVE USER MESSAGE TO DATABASE
      if (!clientId) {
          diagnosticLog += "[ERROR: Frontend failed to send clientId. ] ";
      } else {
          const { error: userErr } = await supabase.from('messages').insert({ client_id: clientId, sender: 'user', content: message });
          if (userErr) diagnosticLog += `[DB ERROR (User): ${userErr.message}] `;
      }

      // 2. CHECK FOR CLOSING 
      const msg = message.toLowerCase();
      if (msg.includes('bye') || msg.includes('goodbye') || msg.includes('thank')) {
          aiReply = "Take care. The Sunrise Team will review your file shortly. We are here if you need us. (Closing chat...)";
          shouldClose = true;
      } 
      // 3. GROQ AI & AFTER-HOURS LOGIC
      else if (groq) {
          try {
            const melbourneTime = new Date().toLocaleString("en-US", { timeZone: "Australia/Melbourne" });
            const dateObj = new Date(melbourneTime);
            const day = dateObj.getDay(); 
            const hour = dateObj.getHours(); 
            const isBusinessHours = day >= 1 && day <= 5 && hour >= 8 && hour < 17;

            let dynamicSystemPrompt = BASE_SYSTEM_PROMPT;
            if (!isBusinessHours) {
                dynamicSystemPrompt += `\n\nAFTER-HOURS INSTRUCTION: It is currently outside business hours. Remind the user the team is offline and will reach out during business hours. Do NOT repeatedly ask for their name if already provided.`;
            }

            const conversation = [
                { role: "system", content: dynamicSystemPrompt },
                ...(history || []),
                { role: "user", content: message }
            ];

            const completion = await groq.chat.completions.create({
                messages: conversation,
                model: "llama-3.1-8b-instant", 
                temperature: 0.15,
                max_tokens: 150,
            });
            aiReply = completion.choices[0]?.message?.content || aiReply;
          } catch (err) {
             aiReply = "I'm having trouble connecting, but I've noted your message.";
          }
      }

      // 4. SAVE AI REPLY TO DATABASE
      if (clientId) {
        const { error: botErr } = await supabase.from('messages').insert({ client_id: clientId, sender: 'bot', content: aiReply });
        if (botErr) diagnosticLog += `[DB ERROR (Bot): ${botErr.message}] `;
      }

      // 5. INJECT DIAGNOSTICS IF FAILURES OCCURRED
      if (diagnosticLog !== "") {
          aiReply = `⚠️ SYSTEM DIAGNOSTIC:\n${diagnosticLog}\n\nOriginal Reply: ${aiReply}`;
      }

      return NextResponse.json({ text: aiReply, shouldClose: shouldClose });
    }

    return NextResponse.json({ error: "Invalid Request" }, { status: 400 });

  } catch (error) {
    return NextResponse.json({ error: "Server Error" }, { status: 500 });
  }
}