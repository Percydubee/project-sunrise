'use client';
import React, { useState, useEffect, useRef, memo } from 'react';
import Link from 'next/link';

// --- INTELLIGENT CHATBOT (NOW WITH EMAIL INTAKE) ---
const Chatbot = memo(() => {
  const [isOpen, setIsOpen] = useState(false);
  const [phase, setPhase] = useState('intake'); 
  const [step, setStep] = useState(0); 
  // ⚠️ NEW: Added email to state
  const [userData, setUserData] = useState({ firstName: '', lastName: '', email: '', phone: '', region: '' });
  const [messages, setMessages] = useState([{ role: 'bot', text: "Welcome. I am the Sunrise Assistant. To begin, what is your first name?" }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const scrollRef = useRef(null);
  const clientIdRef = useRef(null); 

  const VALID_REGIONS = ["north", "west", "metro"];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isOpen, isTyping]);

  // --- REGISTRATION ---
  const registerUser = async (finalData) => {
    try {
      const response = await fetch('/api/chat/ai', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'register', userContext: finalData })
      });
      const data = await response.json();
      
      if (data.success && data.clientId) {
          clientIdRef.current = data.clientId; 
          return true; 
      }
      return false;
    } catch (error) {
      console.error("Registration Error:", error);
      return false;
    }
  };

  // --- CHAT EXECUTION ---
  const executeChat = async (userMsg) => {
    setIsTyping(true);
    try {
        const historyContext = messages.slice(-10).map(m => ({
            role: m.role === 'bot' ? 'assistant' : 'user',
            content: m.text
        }));

        const response = await fetch('/api/chat/ai', { 
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                action: 'chat', 
                message: userMsg,
                clientId: clientIdRef.current, 
                history: historyContext
            })
        });
        const data = await response.json();
        
        const botReply = data.text || "I'm listening...";
        setMessages(prev => [...prev, { role: 'bot', text: botReply }]);

        if (data.shouldClose) {
            setMessages(prev => [...prev, { role: 'bot', text: "🔒 Closing secure session in 5 seconds..." }]);
            setTimeout(() => {
                setIsOpen(false);
                setTimeout(() => {
                    setMessages([{ role: 'bot', text: "Welcome back. How can we help?" }]);
                    setPhase('intake'); 
                    setStep(0);
                    setUserData({ firstName: '', lastName: '', email: '', phone: '', region: '' });
                    clientIdRef.current = null; 
                }, 500); 
            }, 5000); 
        }

    } catch (error) {
        console.error("Chat Error", error);
        setMessages(prev => [...prev, { role: 'bot', text: "⚠️ Connection unstable." }]);
    } finally {
        setIsTyping(false);
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    processInput(input);
  };

  const handleOptionClick = (value) => {
    processInput(value);
  };

  const processInput = async (val) => {
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: val }]);

    if (phase === 'intake') {
        setIsTyping(true);
        
        if (step === 0) {
            setTimeout(() => {
                setUserData(prev => ({ ...prev, firstName: val }));
                setMessages(prev => [...prev, { role: 'bot', text: `Thanks ${val}. And your last name?` }]);
                setStep(1);
                setIsTyping(false);
            }, 500);
        } 
        else if (step === 1) {
            setTimeout(() => {
                setUserData(prev => ({ ...prev, lastName: val }));
                setMessages(prev => [...prev, { role: 'bot', text: "Please select your region:" }]);
                setStep(2);
                setIsTyping(false);
            }, 500);
        } 
        else if (step === 2) {
            setTimeout(() => {
                setUserData(prev => ({ ...prev, region: val }));
                // ⚠️ NEW: Ask for email
                setMessages(prev => [...prev, { role: 'bot', text: "Got it. What is your email address?" }]);
                setStep(3);
                setIsTyping(false);
            }, 500);
        } 
        else if (step === 3) {
            setTimeout(() => {
                setUserData(prev => ({ ...prev, email: val }));
                // ⚠️ NEW: Ask for phone
                setMessages(prev => [...prev, { role: 'bot', text: "Lastly, what is the best phone number to reach you at?" }]);
                setStep(4);
                setIsTyping(false);
            }, 500);
        } 
        else if (step === 4) {
            setMessages(prev => [...prev, { role: 'bot', text: "Creating your secure file..." }]);
            
            const finalData = { ...userData, phone: val };
            setUserData(finalData);
            
            const success = await registerUser(finalData); 
            
            setIsTyping(false);
            if (success) {
                setPhase('chat'); 
                setMessages(prev => [...prev, { role: 'bot', text: "✅ File Created. I'm ready to help. What's on your mind?" }]);
            } else {
                setMessages(prev => [...prev, { role: 'bot', text: "⚠️ There was an issue connecting to the database. Please try again." }]);
            }
        }
    } else {
        executeChat(val);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[300]">
      <button onClick={() => setIsOpen(!isOpen)} className="w-16 h-16 rounded-full shadow-2xl bg-zinc-950 text-[#FFBF3F] text-2xl transition-transform hover:scale-110 flex items-center justify-center border-2 border-white/20">
        {isOpen ? '✕' : '💬'}
      </button>
      
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-[340px] md:w-[400px] h-[600px] bg-white rounded-[40px] shadow-6xl border border-zinc-100 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          <div className="p-6 bg-zinc-950 flex justify-between items-center">
            <div className="text-[#FFBF3F] font-black text-[10px] uppercase tracking-widest">Secure Clinical Line</div>
            <div className={`w-2 h-2 rounded-full ${phase === 'chat' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
          </div>

          <div ref={scrollRef} className="flex-1 p-6 overflow-y-auto bg-zinc-50 space-y-4 custom-scrollbar">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-3xl text-xs font-bold leading-relaxed shadow-sm ${m.role === 'user' ? 'bg-zinc-200 text-zinc-800' : 'bg-orange-600 text-white'}`}>
                    {m.text}
                </div>
              </div>
            ))}
            
            {phase === 'intake' && step === 2 && !isTyping && (
                <div className="flex flex-wrap gap-2 mt-2 animate-in fade-in zoom-in duration-300">
                    {VALID_REGIONS.map(region => (
                        <button key={region} onClick={() => handleOptionClick(region)} className="bg-zinc-100 hover:bg-zinc-950 hover:text-[#FFBF3F] border border-zinc-200 p-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all text-center shadow-sm flex-1">{region}</button>
                    ))}
                </div>
            )}
            {isTyping && <div className="text-[10px] font-bold text-zinc-400 animate-pulse ml-2">Sunrise is typing...</div>}
          </div>

          {!(phase === 'intake' && step === 2) && (
              <form onSubmit={handleSend} className="p-4 bg-white border-t border-zinc-100 flex gap-2">
                <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type here..." className="flex-1 bg-zinc-100 rounded-2xl px-5 py-3 text-sm outline-none font-bold text-zinc-900" disabled={isTyping} />
                <button type="submit" className="w-12 h-12 rounded-2xl bg-zinc-950 text-[#FFBF3F] flex items-center justify-center hover:bg-orange-600 hover:text-white transition-colors shadow-lg" disabled={isTyping}>➔</button>
              </form>
          )}
        </div>
      )}
    </div>
  );
});

// --- MAIN PAGE ---
export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const regions = ["Greater Dandenong", "Casey", "Hume", "Yarra", "Maribyrnong", "Melton", "Wyndham", "Moonee Valley", "Brimbank", "Banyule"];
  
  const partners = [
    { n: 'AAWB', l: 'https://aawb.org.au/', t: true, f: 'African Australian Welfare Bureau' },
    { n: 'Odyssey House', l: 'https://www.odyssey.org.au/', i: '/assets/partners/Odyssey-Victoria-Logo-WHT-1400x460.webp', d: true },
    { n: 'PWRC', l: 'https://pwrc.com.au/', i: '/assets/partners/pwrc-logo_PNG-2-1.png' },
    { n: 'YSAS', l: 'https://ysas.org.au/', i: '/assets/partners/ysas logo.png' }
  ];

  return (
    <main className="min-h-screen bg-[#FFBF3F] text-zinc-950 font-sans selection:bg-zinc-950 selection:text-[#FFBF3F]">
      
      {/* 1. ANNOUNCEMENT */}
      <div className="bg-zinc-950 py-3 overflow-hidden whitespace-nowrap sticky top-0 z-[150]">
        <div className="flex animate-marquee gap-10">
          <span className="text-[9px] font-black uppercase tracking-[0.4em] text-white/90">
            VACAP FUNDED • AFRICAN-LED AOD INITIATIVE • LEAD AGENCY: AAWB • CULTURALLY SAFE CLINICAL CARE • VICTORIA STATEWIDE
          </span>
        </div>
      </div>

      {/* 2. NAVBAR */}
      <nav className="h-28 flex items-center px-6 md:px-12 justify-between relative z-[140]">
        <div className="flex items-center gap-3">
          <img src="/assets/logo.png" className="h-10 w-auto" alt="Logo" />
          <span className="font-black text-xs uppercase tracking-[0.3em] hidden sm:block">Project Sunrise</span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-zinc-500">
           <Link href="/about" className="hover:text-black transition-colors">Our Story</Link>
           <Link href="/services" className="hover:text-black transition-colors">Services</Link>
           <Link href="/refer" className="hover:text-black transition-colors">Referral Portal</Link>
           <Link href="/login" className="flex items-center gap-2 px-4 py-3 bg-white border-2 border-zinc-100 rounded-full hover:border-zinc-900 hover:bg-zinc-900 hover:text-white transition-all group">
              <span className="grayscale group-hover:grayscale-0">🔒</span>
              <span>Staff Portal</span>
           </Link>
           <Link href="/refer" className="bg-zinc-950 text-[#FFBF3F] px-8 py-3 rounded-full hover:bg-orange-600 hover:text-white transition-all font-bold shadow-lg">
             Refer Case
           </Link>
        </div>

        {/* Mobile Toggle */}
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden w-12 h-12 bg-white rounded-full flex flex-col items-center justify-center gap-1.5 shadow-lg border border-zinc-100 z-50"
        >
          <div className={`w-6 h-0.5 bg-zinc-900 transition-all ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <div className={`w-6 h-0.5 bg-zinc-900 transition-all ${mobileMenuOpen ? 'opacity-0' : ''}`} />
          <div className={`w-6 h-0.5 bg-zinc-900 transition-all ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </nav>

      {/* 3. MOBILE MENU OVERLAY */}
      <div className={`fixed inset-0 bg-zinc-950/95 z-[130] backdrop-blur-xl transition-all duration-500 flex flex-col items-center justify-center gap-8 ${mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
         <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="text-3xl font-black text-white uppercase tracking-tighter hover:text-[#FFBF3F]">Our Story</Link>
         <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="text-3xl font-black text-white uppercase tracking-tighter hover:text-[#FFBF3F]">Services</Link>
         <Link href="/refer" onClick={() => setMobileMenuOpen(false)} className="text-3xl font-black text-white uppercase tracking-tighter hover:text-[#FFBF3F]">Referral Portal</Link>
         <div className="w-20 h-1 bg-white/10 rounded-full my-4"></div>
         <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="text-sm font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2">
            <span>🔒</span> Staff Portal
         </Link>
      </div>

      {/* 4. HERO */}
      <section className="pt-20 pb-20 text-center px-6">
        <h1 className="text-6xl md:text-[130px] font-black leading-[0.85] tracking-tighter mb-10 text-zinc-900 drop-shadow-sm">
          DIGNITY <br/> <span className="text-white outline-text">IN RECOVERY.</span>
        </h1>
        <div className="max-w-5xl mx-auto h-[350px] md:h-[550px] rounded-[60px] overflow-hidden shadow-6xl border-4 border-white mb-10 group relative">
          <img src="/assets/counselling.jpg" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Hero" />
          <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
        </div>
        <p className="max-w-2xl mx-auto text-sm md:text-base font-bold text-zinc-800/70 uppercase tracking-[0.3em] leading-loose">
          A specialized Alcohol and Other Drug (AOD) support program for African-Australian youth (12-30) and their families.
        </p>
      </section>

      {/* 5. MISSION & REACH */}
      <section id="about" className="py-32 bg-white rounded-[60px] md:rounded-[120px] mx-4 md:mx-10 shadow-2xl px-10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20">
          <div className="space-y-8">
            <h2 className="text-orange-600 font-black uppercase tracking-[0.8em] text-[10px]">Institutional Mission</h2>
            <h3 className="text-4xl md:text-7xl font-black tracking-tighter leading-none text-zinc-950">African-Led <br/> Consortium.</h3>
            <div className="space-y-6 text-zinc-500 font-bold leading-relaxed text-sm md:text-base">
              <p>Project Sunrise is a collaborative initiative led by the African Australian Welfare Bureau (AAWB) in partnership with Odyssey House Victoria, YSAS, and PWRC.</p>
              <p>Funded by the Victorian African Communities Action Plan (VACAP), we bridge the gap between clinical excellence and cultural safety for the diaspora.</p>
            </div>
            <Link href="/about" className="inline-block border-b-2 border-orange-600 pb-1 text-xs font-black uppercase tracking-widest hover:text-orange-600 transition-colors">Read Full Story &rarr;</Link>
          </div>
          <div className="bg-zinc-50 p-10 rounded-[50px] border-2 border-zinc-100 flex flex-col justify-between shadow-inner">
             <div>
                <h4 className="font-black text-xs uppercase tracking-widest text-zinc-400 mb-6">Regional Coverage (10 LGAs)</h4>
                <div className="flex flex-wrap gap-2">
                    {regions.map(r => <span key={r} className="px-4 py-2 bg-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border border-zinc-100">{r}</span>)}
                </div>
             </div>
             <div className="mt-12 p-8 bg-zinc-950 rounded-3xl text-white">
                <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-2">Lead Agency</p>
                <p className="text-xl font-black tracking-tight mb-2">AAWB</p>
                <p className="text-xs text-zinc-400 font-medium">African Australian Welfare Bureau</p>
             </div>
          </div>
        </div>
      </section>

      {/* 6. STRATEGIC ALLIANCE */}
      <section className="py-32 text-center">
         <p className="text-[10px] font-black uppercase tracking-[1em] text-zinc-400 mb-16">The Strategic Alliance</p>
         <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 px-10">
            {partners.map(p => (
              <a 
                key={p.n} 
                href={p.l} 
                target="_blank" 
                rel="noopener noreferrer" 
                className={`h-28 w-60 flex items-center justify-center rounded-3xl transition-all border border-zinc-100/10 cursor-pointer group hover:scale-105 duration-500 ${p.d ? 'bg-zinc-950 shadow-2xl' : 'bg-white/40 shadow-xl grayscale hover:grayscale-0'}`}
              >
                {p.t ? (
                   <div className="text-center p-4">
                     <p className="text-3xl font-black tracking-tighter group-hover:text-orange-600 transition-colors">AAWB</p>
                     <p className="text-[7px] font-bold text-zinc-500 uppercase tracking-widest mt-1">{p.f}</p>
                   </div>
                ) : (
                   <img src={p.i} className="max-h-[50%] max-w-[80%] object-contain" alt={p.n} />
                )}
              </a>
            ))}
         </div>
      </section>

      {/* FOOTER */}
      <footer className="py-20 text-center border-t border-zinc-900/5">
        <img src="/assets/logo.png" className="h-10 mx-auto mb-6 opacity-40 grayscale" alt="Logo" />
        <p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-400 mb-2">© 2026 Project Sunrise Initiative</p>
        <p className="text-[9px] font-black uppercase tracking-widest text-zinc-300">Institutional Build by AfroLink Solutions</p>
      </footer>

      {/* GLOBAL STYLES */}
      <style jsx global>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-marquee { animation: marquee 30s linear infinite; }
        .outline-text { -webkit-text-stroke: 1.5px #18181b; }
        .shadow-6xl { box-shadow: 0 50px 100px -20px rgba(0,0,0,0.12); }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e2e2; border-radius: 10px; }
      `}</style>
      
      <Chatbot />
    </main>
  );
}