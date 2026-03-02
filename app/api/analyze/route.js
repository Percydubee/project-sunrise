import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { transcript } = await req.json();

    if (!transcript || transcript.length === 0) {
      return NextResponse.json({ error: "No transcript provided" }, { status: 400 });
    }
    const conversation = transcript.map(m => `${m.sender === 'bot' ? 'Sunrise Bot' : 'Patient'}: ${m.content}`).join('\n');

    // 🎨 HUMAN CLINICIAN PROMPT: Forces terse, direct medical writing and bans AI filler words
    const systemPrompt = `
      You are an expert clinical psychiatric scribe. Analyze the intake chat transcript and output ONLY a valid JSON object.
      
      CRITICAL INSTRUCTIONS:
      1. Write like a busy human clinician. Be terse, direct, and concise. Do NOT use full conversational sentences.
      2. DO NOT use asterisks, bolding, or any markdown formatting.
      3. DO NOT use overly robotic or typical AI filler words (e.g., "facilitate", "interacted via text-based interface", "the patient expressed", "communication was coherent").
      4. Use standard medical shorthand where appropriate (e.g., 'Pt' for patient, 'Info' for information).

      {
        "chief_complaint": "Concise 1-sentence clinical summary of the primary presenting issue.",
        "risk_factors": ["Array of specific clinical risk factors. Output ['None identified'] if absent."],
        "suggested_plan": ["Array of concise, actionable clinical steps for the case manager."],
        "soap_note": "A concise medical SOAP note. Format EXACTLY with these headers on new lines: SUBJECTIVE:, OBJECTIVE:, ASSESSMENT:, PLAN:. Keep descriptions brief and strictly factual."
      }

      Transcript:
      ${conversation}
    `;

    if (!process.env.GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is missing. Check your .env.local file.");
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}` 
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile', 
        response_format: { type: "json_object" },
        messages: [{ role: 'system', content: systemPrompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
        console.error("Groq API Error:", data);
        return NextResponse.json({ error: data.error?.message || 'Groq API error' }, { status: response.status });
    }

    const aiAnalysis = JSON.parse(data.choices[0].message.content);

    return NextResponse.json(aiAnalysis);

  } catch (error) {
    console.error("AI Analysis Error:", error);
    return NextResponse.json({ error: 'Failed to analyze transcript' }, { status: 500 });
  }
}