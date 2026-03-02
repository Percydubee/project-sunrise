'use client';
import React, { useState } from 'react';
import Link from 'next/link';

export default function ReferralPortal() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <main className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
      {/* SECURE HEADER */}
      <section className="pt-32 pb-16 px-8 bg-zinc-950 text-white rounded-b-[50px] shadow-2xl">
        <div className="container mx-auto max-w-4xl">
          <Link href="/" className="text-[10px] font-black uppercase tracking-[0.3em] text-[#FFBF3F] mb-8 block">← Back to Main</Link>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Secure Clinical Referral Line</span>
          </div>
          <h1 className="text-4xl md:text-7xl font-black tracking-tighter mb-6 italic font-serif text-white">Refer a Case.</h1>
          <p className="text-lg text-zinc-400 font-medium max-w-2xl">
            Professional intake for GPs, Justice Workers, and Educators. Referrals are reviewed by our clinical lead within 24 business hours.
          </p>
        </div>
      </section>

      {/* REFERRAL FORM */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-4xl bg-white p-8 md:p-16 rounded-[60px] shadow-6xl border border-zinc-100">
          {!submitted ? (
            <form className="space-y-12" onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
              {/* SECTION 1: REFERRER INFO */}
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-orange-600 mb-8">01. Referrer Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase">Your Full Name</label>
                    <input required className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl outline-none focus:border-[#FFBF3F] font-bold transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase">Organization / Agency</label>
                    <input required className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl outline-none focus:border-[#FFBF3F] font-bold transition-all" />
                  </div>
                </div>
              </div>

              {/* SECTION 2: CLIENT INFO */}
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-orange-600 mb-8">02. Client Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input placeholder="Client Name" className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl outline-none focus:border-[#FFBF3F] font-bold transition-all" />
                  <input placeholder="Client Age (12-30)" className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl outline-none focus:border-[#FFBF3F] font-bold transition-all" />
                  <select className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl outline-none focus:border-[#FFBF3F] font-bold transition-all appearance-none">
                    <option>Select Region</option>
                    <option>Greater Dandenong</option>
                    <option>Melton / Wyndham</option>
                    <option>Hume / Flemington</option>
                  </select>
                  <input placeholder="Client Phone" className="w-full bg-zinc-50 border border-zinc-200 p-4 rounded-2xl outline-none focus:border-[#FFBF3F] font-bold transition-all" />
                </div>
              </div>

              <button type="submit" className="w-full bg-zinc-950 text-[#FFBF3F] py-8 rounded-[30px] font-black uppercase tracking-widest text-sm hover:bg-orange-600 hover:text-white transition-all shadow-6xl">
                Submit Secure Referral
              </button>
            </form>
          ) : (
            <div className="py-20 text-center animate-in fade-in zoom-in duration-500">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 text-4xl">✓</div>
              <h2 className="text-3xl font-black mb-4">Referral Received</h2>
              <p className="text-zinc-500 font-bold">A Clinical Lead will review this file within 24 hours. A confirmation has been sent to your email.</p>
              <button onClick={() => setSubmitted(false)} className="mt-10 text-xs font-black uppercase tracking-widest border-b-2 border-zinc-200 pb-1">Submit another</button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}