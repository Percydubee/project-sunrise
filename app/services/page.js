'use client';
import React from 'react';
import Link from 'next/link';

export default function ServicesPage() {
  const deepServices = [
    { 
      t: 'Counselling & Outreach', 
      d: 'One-on-one sessions delivered in-home or at community hubs by bi-cultural workers.',
      m: 'Utilizing Culturally Responsive Narrative Therapy and Harm Reduction models.' 
    },
    { 
      t: 'Justice Advocacy', 
      d: 'Court support and diversionary pathways for African youth involved with the legal system.',
      m: 'Direct collaboration with Youth Justice and Victoria Police diversion units.' 
    },
    { 
      t: 'Family Support', 
      d: 'Intergenerational mediation to assist parents in understanding the Australian AOD landscape.',
      m: 'Aligned with the MARAM Framework for family safety and preservation.' 
    }
  ];

  return (
    <main className="min-h-screen bg-white font-sans text-zinc-950 antialiased">
      <section className="pt-40 pb-20 px-10 bg-[#FFBF3F] rounded-b-[80px]">
        <div className="container mx-auto">
          <Link href="/" className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-900 mb-8 block">← Back</Link>
          <h1 className="text-5xl md:text-9xl font-black tracking-tighter leading-none italic font-serif">Clinical <br/> <span className="text-white">Services.</span></h1>
        </div>
      </section>

      <section className="py-32 container mx-auto px-10">
        <div className="grid grid-cols-1 gap-12">
          {deepServices.map((s, i) => (
            <div key={i} className="flex flex-col md:flex-row gap-12 items-start border-b border-zinc-100 pb-12 last:border-0">
               <div className="text-5xl font-black text-orange-600/20 tracking-tighter italic">0{i+1}</div>
               <div className="flex-1">
                 <h3 className="text-3xl font-black mb-4 uppercase tracking-tighter">{s.t}</h3>
                 <p className="text-xl font-bold text-zinc-800 mb-6 leading-relaxed max-w-2xl">{s.d}</p>
                 <div className="bg-zinc-950 p-6 rounded-3xl text-white inline-block">
                    <p className="text-[9px] font-black uppercase tracking-widest text-[#FFBF3F] mb-2">Methodology</p>
                    <p className="text-sm font-medium opacity-80">{s.m}</p>
                 </div>
               </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}