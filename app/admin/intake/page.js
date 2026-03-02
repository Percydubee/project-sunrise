'use client';
import { createBrowserClient } from '@supabase/ssr';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const Icons = {
  Back: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>,
  UserPlus: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3.75 13.5v-2.875a3.375 3.375 0 013.375-3.375h6.875a3.375 3.375 0 013.375 3.375v2.875M3.75 20.25v-1.5a3.375 3.375 0 013.375-3.375h15" /></svg>,
  Save: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
};

export default function NewIntake() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    region: 'metro',
    risk: 'LOW',
    initial_note: ''
  });

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.first_name || !formData.last_name || !formData.phone) {
        alert("Please fill in all required fields.");
        return;
    }
    setLoading(true);

    // 1. Create Patient
    const { data, error } = await supabase.from('clients').insert([{
        first_name: formData.first_name,
        last_name: formData.last_name,
        phone: formData.phone,
        region: formData.region,
        manual_risk: formData.risk,
        status: 'new',
        clinical_notes: formData.initial_note ? [{
            id: Date.now(),
            text: `INTAKE NOTE: ${formData.initial_note}`,
            author: 'Intake Officer',
            timestamp: new Date().toISOString()
        }] : []
    }]).select();

    if (error) {
        alert("Error creating patient: " + error.message);
        setLoading(false);
    } else {
        // 2. Redirect to their new Case File
        router.push(`/admin/cases/${data[0].id}`);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 flex justify-center items-center p-6">
      
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-xl border border-zinc-100 overflow-hidden">
        {/* HEADER */}
        <div className="bg-zinc-900 px-8 py-6 flex justify-between items-center">
            <div className="flex items-center gap-4">
                <Link href="/admin/dashboard" className="text-zinc-400 hover:text-white transition-colors">
                    <Icons.Back className="w-5 h-5" />
                </Link>
                <h1 className="text-xl font-black text-white tracking-tight">New Patient Intake</h1>
            </div>
            <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-500">
                <Icons.UserPlus className="w-4 h-4" />
            </div>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-8 space-y-8">
            
            {/* SECTION 1: DEMOGRAPHICS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">First Name</label>
                    <input type="text" className="w-full p-4 bg-zinc-50 rounded-xl border border-zinc-100 focus:ring-2 focus:ring-orange-500 outline-none font-bold" 
                        placeholder="Jane" value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} />
                </div>
                <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Last Name</label>
                    <input type="text" className="w-full p-4 bg-zinc-50 rounded-xl border border-zinc-100 focus:ring-2 focus:ring-orange-500 outline-none font-bold" 
                        placeholder="Doe" value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} />
                </div>
                <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Mobile Number</label>
                    <input type="tel" className="w-full p-4 bg-zinc-50 rounded-xl border border-zinc-100 focus:ring-2 focus:ring-orange-500 outline-none font-bold font-mono text-sm" 
                        placeholder="0400 000 000" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
                </div>
            </div>

            <div className="h-px bg-zinc-100"></div>

            {/* SECTION 2: TRIAGE */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Region</label>
                    <select className="w-full p-4 bg-zinc-50 rounded-xl border border-zinc-100 focus:ring-2 focus:ring-orange-500 outline-none font-bold text-sm cursor-pointer"
                        value={formData.region} onChange={e => setFormData({...formData, region: e.target.value})}>
                        <option value="metro">Metro</option>
                        <option value="west">West</option>
                        <option value="north">North</option>
                    </select>
                </div>
                <div>
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Initial Risk Assessment</label>
                    <div className="grid grid-cols-3 gap-2">
                        {['LOW', 'MODERATE', 'CRITICAL'].map(r => (
                            <button key={r} type="button" onClick={() => setFormData({...formData, risk: r})}
                                className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all ${
                                    formData.risk === r 
                                    ? (r === 'CRITICAL' ? 'bg-red-500 text-white border-red-500' : r === 'MODERATE' ? 'bg-orange-500 text-white border-orange-500' : 'bg-green-500 text-white border-green-500') 
                                    : 'bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300'
                                }`}>
                                {r}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Initial Notes / Referral Reason</label>
                <textarea className="w-full p-4 bg-zinc-50 rounded-xl border border-zinc-100 focus:ring-2 focus:ring-orange-500 outline-none text-sm min-h-[100px] resize-none" 
                    placeholder="Brief summary of why the client is seeking help..." value={formData.initial_note} onChange={e => setFormData({...formData, initial_note: e.target.value})} />
            </div>

            <button disabled={loading} className="w-full py-4 bg-zinc-900 hover:bg-black text-white rounded-xl font-black uppercase tracking-widest text-sm flex items-center justify-center gap-3 transition-all shadow-lg shadow-zinc-200 disabled:opacity-50">
                {loading ? 'Creating Profile...' : <><Icons.Save className="w-5 h-5" /> Create Case File</>}
            </button>

        </form>
      </div>
    </div>
  );
}