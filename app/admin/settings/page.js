'use client';
import { createBrowserClient } from '@supabase/ssr';
import { useEffect, useState } from 'react';
import Link from 'next/link';

// --- ICONS ---
const Icons = {
  Back: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>,
  Trash: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>,
  Plus: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
};

export default function SettingsPage() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newMember, setNewMember] = useState({ name: '', role: '', color: 'bg-zinc-500' });

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    const { data } = await supabase.from('team').select('*').order('created_at');
    if (data) setTeam(data);
    setLoading(false);
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMember.name) return;
    
    await supabase.from('team').insert([newMember]);
    setNewMember({ name: '', role: '', color: 'bg-zinc-500' });
    fetchTeam();
  };

  const handleDelete = async (id) => {
    if(!confirm("Remove this staff member?")) return;
    await supabase.from('team').delete().eq('id', id);
    fetchTeam();
  };

  const colors = [
    { name: 'Purple', val: 'bg-purple-600' },
    { name: 'Blue', val: 'bg-blue-600' },
    { name: 'Orange', val: 'bg-orange-600' },
    { name: 'Green', val: 'bg-emerald-600' },
    { name: 'Pink', val: 'bg-pink-600' },
  ];

  if (loading) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-bold text-zinc-400">LOADING SETTINGS...</div>;

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 pb-20">
      
      {/* HEADER */}
      <div className="bg-white border-b border-zinc-200 sticky top-0 z-20 shadow-sm">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-2 text-zinc-400 hover:text-orange-600 font-bold text-xs uppercase tracking-wider transition-colors">
            <Icons.Back className="w-4 h-4" /> Dashboard
          </Link>
          <span className="font-black text-sm uppercase tracking-widest text-zinc-900">System Settings</span>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-black mb-2">Team Management</h1>
        <p className="text-zinc-500 mb-10">Manage the staff members available for case assignment.</p>

        {/* ADD MEMBER FORM */}
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-100 mb-10">
            <h3 className="text-sm font-black uppercase tracking-widest mb-6">Add New Staff</h3>
            <form onSubmit={handleAddMember} className="flex flex-col md:flex-row gap-4 items-end">
                <div className="w-full">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Name</label>
                    <input className="w-full p-3 bg-zinc-50 rounded-xl border border-zinc-200 outline-none focus:ring-2 focus:ring-orange-500 font-bold text-sm" 
                        placeholder="e.g. Sarah" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} />
                </div>
                <div className="w-full">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Role</label>
                    <input className="w-full p-3 bg-zinc-50 rounded-xl border border-zinc-200 outline-none focus:ring-2 focus:ring-orange-500 font-bold text-sm" 
                        placeholder="e.g. Intake Officer" value={newMember.role} onChange={e => setNewMember({...newMember, role: e.target.value})} />
                </div>
                <div className="w-full md:w-auto">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 block">Badge Color</label>
                    <div className="flex gap-2 bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                        {colors.map(c => (
                            <button key={c.val} type="button" onClick={() => setNewMember({...newMember, color: c.val})} 
                                className={`w-5 h-5 rounded-full ${c.val} ${newMember.color === c.val ? 'ring-2 ring-offset-2 ring-black' : 'opacity-50 hover:opacity-100'}`} />
                        ))}
                    </div>
                </div>
                <button className="w-full md:w-auto py-3 px-6 bg-zinc-900 text-white rounded-xl font-bold uppercase text-xs tracking-wider hover:bg-black transition-all flex items-center justify-center gap-2">
                    <Icons.Plus className="w-4 h-4" /> Add
                </button>
            </form>
        </div>

        {/* TEAM LIST */}
        <div className="bg-white rounded-3xl shadow-sm border border-zinc-100 overflow-hidden">
            <div className="grid grid-cols-12 px-8 py-4 border-b border-zinc-50 bg-zinc-50/50">
                <div className="col-span-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Name</div>
                <div className="col-span-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Role</div>
                <div className="col-span-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Color</div>
                <div className="col-span-2 text-[10px] font-bold text-zinc-400 uppercase tracking-widest text-right">Action</div>
            </div>
            <div className="divide-y divide-zinc-50">
                {team.map((member) => (
                    <div key={member.id} className="grid grid-cols-12 px-8 py-5 items-center">
                        <div className="col-span-4 font-bold text-sm text-zinc-900">{member.name}</div>
                        <div className="col-span-4 text-xs font-medium text-zinc-500">{member.role}</div>
                        <div className="col-span-2"><div className={`w-4 h-4 rounded-full ${member.color}`}></div></div>
                        <div className="col-span-2 text-right">
                            <button onClick={() => handleDelete(member.id)} className="text-zinc-400 hover:text-red-600 transition-colors">
                                <Icons.Trash className="w-4 h-4 ml-auto" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>

      </main>
    </div>
  );
}