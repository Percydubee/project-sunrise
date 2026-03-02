'use client';
import React from 'react';
import Link from 'next/link';

export default function AboutPage() {
  const stats = [
    { label: 'Families Supported', value: '500+' },
    { label: 'Client Satisfaction', value: '95%' },
    { label: 'Regional Hubs', value: '10' }
  ];

  const regions = [
    "Greater Dandenong", "Casey", "Hume", "Yarra", "Maribyrnong", "Melton", "Wyndham", "Moonee Valley", "Brimbank", "Banyule"
  ];

  return (
    <main className="min-h-screen bg-zinc-50 font-sans text-zinc-900 selection:bg-black selection:text-[#FFBF3F]">
      
      {/* 1. HEADER */}
      <section className="pt-40 pb-24 px-8 bg-zinc-950 text-white rounded-b-[60px] md:rounded-b-[100px] shadow-2xl relative overflow-hidden">
        <div className="container mx-auto max-w-5xl relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-[#FFBF3F] mb-8 hover:text-white transition-colors">
            <span>← Return Home</span>
          </Link>
          <h1 className="text-5xl md:text-9xl font-black tracking-tighter italic font-serif text-white mb-8">
            Our Story.
          </h1>
          <p className="text-xl md:text-2xl text-zinc-400 font-bold max-w-3xl leading-relaxed">
            Project Sunrise is an African-led Alcohol and Other Drug (AOD) initiative funded by the 
            <span className="text-[#FFBF3F]"> Victorian African Communities Action Plan (VACAP)</span>.
          </p>
        </div>
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[#FFBF3F] rounded-full blur-[200px] opacity-10 pointer-events-none"></div>
      </section>

      {/* 2. STATS STRIP */}
      <div className="container mx-auto px-10 -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((s, i) => (
            <div key={i} className="bg-white p-10 rounded-[40px] shadow-xl border border-zinc-100 text-center hover:-translate-y-2 transition-transform duration-500">
              <p className="text-5xl font-black text-zinc-900 mb-2">{s.value}</p>
              <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 3. MISSION CONTENT */}
      <section className="py-32 px-6 md:px-10 container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start">
          
          {/* Left: Text */}
          <div>
            <h2 className="text-orange-600 font-black uppercase tracking-[0.8em] text-[10px] mb-8">The Mission</h2>
            <h3 className="text-4xl md:text-6xl font-black mb-10 tracking-tight leading-none text-zinc-900">
              Bridging the gap between clinical excellence and cultural safety.
            </h3>
            <div className="space-y-8 text-zinc-600 font-medium text-lg leading-relaxed">
              <p>
                Mainstream health services often fail to account for the unique migratory, intergenerational, and cultural experiences of the African-Australian diaspora. This creates a barrier to access, leading to poorer health outcomes.
              </p>
              <p>
                Our primary objective is to decolonize the treatment process. We work specifically with young people aged <span className="text-zinc-900 font-black">12 to 30</span>, delivering counselling and case management through bi-cultural outreach workers who understand the nuance of the community.
              </p>
            </div>
          </div>

          {/* Right: Strategy Card */}
          <div className="bg-white p-12 rounded-[60px] border border-zinc-200 shadow-2xl relative">
             <h4 className="text-2xl font-black mb-8 uppercase tracking-tight">Strategic Goals</h4>
             <ul className="space-y-6">
               {[
                 'Build trust between service providers and community.',
                 'Improve understanding of drug-related harm.',
                 'Sustain long-term cultural competency improvements.',
                 'Direct outreach to high-need regional hubs.'
               ].map((goal, i) => (
                 <li key={i} className="flex gap-5 items-start">
                   <span className="text-[#FFBF3F] font-black text-xl">0{i+1}</span>
                   <span className="text-sm font-bold text-zinc-800 pt-1">{goal}</span>
                 </li>
               ))}
             </ul>
             <div className="mt-12 pt-10 border-t border-zinc-100">
                <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-4">Service Area (10 LGAs)</p>
                <div className="flex flex-wrap gap-2">
                    {regions.map(r => (
                        <span key={r} className="px-3 py-1 bg-zinc-50 border border-zinc-100 rounded-full text-[9px] font-black uppercase tracking-widest text-zinc-500">
                            {r}
                        </span>
                    ))}
                </div>
             </div>
          </div>

        </div>
      </section>

      {/* 4. FOOTER */}
      <footer className="py-20 text-center border-t border-zinc-200">
        <div className="flex flex-col items-center gap-4">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-zinc-400">© 2026 Project Sunrise Initiative</p>
            <p className="text-[9px] font-black uppercase tracking-widest text-zinc-300"> Institutional Tech by AfroLink Solutions</p>
        </div>
      </footer>

    </main>
  );
}