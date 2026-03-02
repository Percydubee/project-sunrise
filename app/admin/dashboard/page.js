'use client';
import { createBrowserClient } from '@supabase/ssr';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from 'recharts';

// --- ICONS ---
const Icons = {
  Search: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>,
  Lock: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25 2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>,
  List: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>,
  Chart: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6a7.5 7.5 0 107.5 7.5h-7.5V6z" /><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0013.5 3v7.5z" /></svg>,
  Board: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25" /></svg>,
  Users: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>,
  Right: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>,
  Left: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>,
  UserPlus: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3.75 13.5v-2.875a3.375 3.375 0 013.375-3.375h6.875a3.375 3.375 0 013.375 3.375v2.875M3.75 20.25v-1.5a3.375 3.375 0 013.375-3.375h15" /></svg>,
  Sun: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>,
  Moon: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" /></svg>,
  Check: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
};

const Toast = ({ message, visible }) => (
    <div className={`fixed bottom-8 right-8 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 transition-all duration-500 transform ${visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'} z-50`}>
        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white"><Icons.Check className="w-3 h-3" /></div>
        <span className="font-bold text-sm tracking-wide">{message}</span>
    </div>
);

export default function ClinicalDashboard() {
  const [user, setUser] = useState(null);
  const [permissionLevel, setPermissionLevel] = useState('staff'); // NEW: Default to staff
  const [clients, setClients] = useState([]);
  const [team, setTeam] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  // UI STATE
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRegion, setFilterRegion] = useState('all');
  const [viewMode, setViewMode] = useState('list'); 
  const [activeStatFilter, setActiveStatFilter] = useState('all');
  const [darkMode, setDarkMode] = useState(false);
  const [toast, setToast] = useState({ show: false, msg: '' });

  const router = useRouter();
  const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  useEffect(() => {
    const init = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (error || !user) { router.push('/login'); return; }
      setUser(user);

      // 1. Fetch Clients
      const { data: clientData } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
      if (clientData) setClients(clientData);
      
      // 2. Fetch Team
      const { data: teamData } = await supabase.from('team').select('*');
      if (teamData) setTeam(teamData);

      // 3. SECURITY CHECK: Who am I?
      const currentUserProfile = teamData?.find(t => t.email === user.email);
      if (currentUserProfile) {
          setPermissionLevel(currentUserProfile.permission_level || 'staff');
      }

      setLoading(false);
    };
    init();
  }, []);

  const showToast = (msg) => {
      setToast({ show: true, msg });
      setTimeout(() => setToast({ show: false, msg: '' }), 3000);
  };

  const updateStatus = async (id, direction, currentStatus) => {
      const flow = ['new', 'active', 'closed'];
      const currentIndex = flow.indexOf(currentStatus || 'new');
      let newIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
      if (newIndex < 0 || newIndex >= flow.length) return;
      const newStatus = flow[newIndex];
      setClients(clients.map(c => c.id === id ? { ...c, status: newStatus } : c));
      await supabase.from('clients').update({ status: newStatus }).eq('id', id);
      showToast(`Status updated to ${newStatus.toUpperCase()}`);
  };

  // --- STATS & CHARTS ---
  const stats = { total: clients.length, critical: clients.filter(c => c.manual_risk === 'CRITICAL').length, active: clients.filter(c => c.status === 'active').length };
  
  const filteredClients = clients.filter(client => {
    const matchesSearch = client.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) || client.last_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = filterRegion === 'all' || client.region === filterRegion;
    let matchesStat = true;
    if (activeStatFilter === 'critical') matchesStat = client.manual_risk === 'CRITICAL';
    if (activeStatFilter === 'active') matchesStat = client.status === 'active';
    return matchesSearch && matchesRegion && matchesStat;
  });

  const regionRiskStats = { metro: { low:0, mod:0, crit:0 }, west: { low:0, mod:0, crit:0 }, north: { low:0, mod:0, crit:0 } };
  clients.forEach(c => {
      const r = c.region ? c.region.toLowerCase() : 'metro';
      const risk = (c.manual_risk || 'LOW').toLowerCase();
      if (regionRiskStats[r]) {
          if (risk.includes('low')) regionRiskStats[r].low++;
          else if (risk.includes('mod')) regionRiskStats[r].mod++;
          else if (risk.includes('crit')) regionRiskStats[r].crit++;
      }
  });
  const heatmapData = Object.keys(regionRiskStats).map(r => ({
      name: r.charAt(0).toUpperCase() + r.slice(1),
      Low: regionRiskStats[r].low,
      Moderate: regionRiskStats[r].mod,
      Critical: regionRiskStats[r].crit
  }));

  const staffStats = clients.reduce((acc, c) => {
      if (c.status === 'active') { const name = c.assigned_to || 'Unassigned'; acc[name] = (acc[name] || 0) + 1; } return acc;
  }, {});
  const staffData = Object.keys(staffStats).map(name => ({ name, Active: staffStats[name] }));

  const riskData = [{ name: 'Low', value: clients.filter(c => (!c.manual_risk || c.manual_risk === 'LOW')).length, color: '#10B981' }, { name: 'Moderate', value: clients.filter(c => c.manual_risk === 'MODERATE').length, color: '#F97316' }, { name: 'Critical', value: clients.filter(c => c.manual_risk === 'CRITICAL').length, color: '#EF4444' }];

  const columns = { new: filteredClients.filter(c => !c.status || c.status === 'new'), active: filteredClients.filter(c => c.status === 'active'), closed: filteredClients.filter(c => c.status === 'closed') };
  const getStaffColor = (name) => { const member = team.find(t => t.name === name); return member ? member.color : 'bg-zinc-300'; };

  if (loading) return <div className={`min-h-screen p-8 transition-colors duration-500 ${darkMode ? 'bg-zinc-950' : 'bg-zinc-50'}`}><div className="animate-pulse space-y-8 max-w-7xl mx-auto"><div className="h-20 bg-zinc-200 dark:bg-zinc-800 rounded-xl"></div><div className="grid grid-cols-3 gap-6"><div className="h-32 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div><div className="h-32 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div><div className="h-32 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div></div></div></div>;

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 ${darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}>
      <Toast message={toast.msg} visible={toast.show} />

      <header className={`px-8 py-4 flex justify-between items-center sticky top-0 z-20 shadow-sm transition-colors duration-500 ${darkMode ? 'bg-zinc-900 border-b border-zinc-800' : 'bg-white border-b border-zinc-100'}`}>
        <div className="flex items-center gap-4">
          <img src="/assets/logo.png" alt="Project Sunrise" className="h-10 w-auto object-contain" />
          <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${darkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-500'}`}>CRM Admin</span>
        </div>
        <div className="flex items-center gap-4">
            <div className={`flex p-1 rounded-lg ${darkMode ? 'bg-zinc-800' : 'bg-zinc-100'}`}>
                {['list', 'board', 'analytics'].map(mode => (
                    <button key={mode} onClick={() => setViewMode(mode)} className={`px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all ${viewMode === mode ? (darkMode ? 'bg-zinc-700 text-white shadow-sm' : 'bg-white shadow-sm text-zinc-900') : (darkMode ? 'text-zinc-500 hover:text-zinc-300' : 'text-zinc-400 hover:text-zinc-600')}`}>
                        {mode === 'list' && <Icons.List className="w-4 h-4" />}
                        {mode === 'board' && <Icons.Board className="w-4 h-4" />}
                        {mode === 'analytics' && <Icons.Chart className="w-4 h-4" />}
                        {mode.charAt(0).toUpperCase() + mode.slice(1)}
                    </button>
                ))}
            </div>
            <div className={`h-6 w-px ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}></div>
            <Link href="/admin/intake" className="flex items-center gap-2 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all shadow-md shadow-orange-900/20"><Icons.UserPlus className="w-4 h-4" /> New Intake</Link>
            
            {/* SECURE LINKS: Only show if Admin */}
            {permissionLevel === 'admin' && (
                <>
                    <Link href="/admin/reports" className={`flex items-center gap-2 border px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${darkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-300' : 'bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-600'}`}><Icons.Chart className="w-4 h-4" /> Reports</Link>
                    <Link href="/admin/settings" className={`flex items-center gap-2 border px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${darkMode ? 'bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-300' : 'bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-600'}`}><Icons.Users className="w-4 h-4" /> Team</Link>
                </>
            )}

            <button onClick={() => setDarkMode(!darkMode)} className={`p-2 rounded-lg transition-colors ${darkMode ? 'text-yellow-400 hover:bg-zinc-800' : 'text-zinc-400 hover:bg-zinc-100'}`}>{darkMode ? <Icons.Sun className="w-5 h-5" /> : <Icons.Moon className="w-5 h-5" />}</button>
            <button onClick={async () => { await supabase.auth.signOut(); window.location.href = '/login'; }} className="flex items-center gap-2 px-4 py-2 bg-black hover:bg-zinc-800 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors">Sign Out <Icons.Lock className="w-3 h-3" /></button>
        </div>
      </header>

      {/* BODY CONTENT (Same as before) */}
      <main className="max-w-7xl mx-auto p-8">
        {/* ... (Keep the rest of the file content for Stats, Analytics, Board, List - NO CHANGES NEEDED BELOW THIS) ... */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <button onClick={() => setActiveStatFilter('all')} className={`p-6 rounded-2xl border flex flex-col justify-between text-left transition-all hover:shadow-md ${darkMode ? (activeStatFilter === 'all' ? 'bg-zinc-800 border-zinc-700 ring-2 ring-zinc-500' : 'bg-zinc-900 border-zinc-800') : (activeStatFilter === 'all' ? 'bg-zinc-900 border-zinc-900 ring-2 ring-zinc-200' : 'bg-white border-zinc-100')}`}>
                <p className="text-[10px] font-black uppercase tracking-widest mb-1 text-zinc-500">Total Intakes</p><p className={`text-3xl font-black ${darkMode ? 'text-white' : (activeStatFilter === 'all' ? 'text-white' : 'text-zinc-900')}`}>{stats.total}</p>
            </button>
            <button onClick={() => setActiveStatFilter('critical')} className={`p-6 rounded-2xl border flex flex-col justify-between text-left transition-all hover:shadow-md ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'} ${activeStatFilter === 'critical' ? 'ring-2 ring-red-500 border-red-500' : 'border-l-4 border-l-red-500'}`}>
                 <p className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-1">Critical Risk</p><p className={`text-3xl font-black ${darkMode ? 'text-white' : 'text-zinc-900'}`}>{stats.critical}</p>
            </button>
            <button onClick={() => setActiveStatFilter('active')} className={`p-6 rounded-2xl border flex flex-col justify-between text-left transition-all hover:shadow-md ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'} ${activeStatFilter === 'active' ? 'ring-2 ring-blue-500 border-blue-500' : 'border-l-4 border-l-blue-500'}`}>
                 <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1">Active Cases</p><p className={`text-3xl font-black ${darkMode ? 'text-white' : 'text-zinc-900'}`}>{stats.active}</p>
            </button>
        </div>

        {/* ANALYTICS */}
        {viewMode === 'analytics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className={`p-8 rounded-3xl shadow-sm border col-span-2 ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'}`}>
                    <h3 className={`text-sm font-black uppercase tracking-widest mb-6 ${darkMode ? 'text-zinc-400' : 'text-zinc-900'}`}>The Crisis Map: Risk by Region</h3>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={heatmapData}>
                                <XAxis dataKey="name" stroke={darkMode ? '#52525b' : '#a1a1aa'} />
                                <YAxis stroke={darkMode ? '#52525b' : '#a1a1aa'} />
                                <RechartsTooltip contentStyle={{backgroundColor: darkMode ? '#18181b' : '#fff', borderRadius: '12px', border: 'none'}} />
                                <Legend />
                                <Bar dataKey="Low" stackId="a" fill="#10B981" />
                                <Bar dataKey="Moderate" stackId="a" fill="#F97316" />
                                <Bar dataKey="Critical" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className={`p-8 rounded-3xl shadow-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'}`}>
                    <h3 className={`text-sm font-black uppercase tracking-widest mb-6 ${darkMode ? 'text-zinc-400' : 'text-zinc-900'}`}>Staff Workload (Active Cases)</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={staffData} layout="vertical"><XAxis type="number" hide /><YAxis dataKey="name" type="category" width={80} stroke={darkMode ? '#52525b' : '#a1a1aa'} fontSize={10} fontWeight="bold" /><RechartsTooltip cursor={{fill: 'transparent'}} contentStyle={{backgroundColor: darkMode ? '#18181b' : '#fff', borderRadius: '10px', border: 'none'}} /><Bar dataKey="Active" fill="#8B5CF6" radius={[0, 4, 4, 0]} barSize={20} /></BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className={`p-8 rounded-3xl shadow-sm border ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'}`}>
                    <h3 className={`text-sm font-black uppercase tracking-widest mb-6 ${darkMode ? 'text-zinc-400' : 'text-zinc-900'}`}>Overall Risk Profile</h3>
                    <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={riskData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">{riskData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}</Pie><RechartsTooltip contentStyle={{backgroundColor: darkMode ? '#18181b' : '#fff', borderRadius: '10px', border: 'none'}} /><Legend verticalAlign="bottom" height={36}/></PieChart></ResponsiveContainer>
                    </div>
                </div>
            </div>
        )}

        {/* BOARD VIEW */}
        {viewMode === 'board' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in duration-500 h-[600px]">
                {['new', 'active', 'closed'].map(status => (
                    <div key={status} className={`rounded-3xl p-4 flex flex-col h-full ${darkMode ? 'bg-zinc-900/50 border border-zinc-800' : 'bg-zinc-100'}`}>
                        <div className="flex items-center justify-between mb-4 px-2">
                            <h3 className="font-black text-xs uppercase tracking-widest text-zinc-500">{status} Cases</h3>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${darkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-200 text-zinc-600'}`}>{columns[status].length}</span>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-hide">
                            {columns[status].map(c => {
                                const riskColor = c.manual_risk === 'CRITICAL' ? 'bg-red-500' : c.manual_risk === 'MODERATE' ? 'bg-orange-500' : 'bg-green-500';
                                return (
                                    <div key={c.id} onClick={() => router.push(`/admin/cases/${c.id}`)} className={`p-4 rounded-2xl shadow-sm border hover:shadow-md cursor-pointer transition-all active:scale-95 group relative ${darkMode ? 'bg-zinc-900 border-zinc-800 hover:border-zinc-700' : 'bg-white border-zinc-200'}`}>
                                        <div className="flex justify-between items-start mb-2"><div className={`w-2 h-2 rounded-full ${riskColor}`}></div>{c.assigned_to && <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white ${getStaffColor(c.assigned_to)}`}>{c.assigned_to[0]}</div>}</div>
                                        <h4 className={`font-bold text-sm mb-1 group-hover:text-orange-600 transition-colors ${darkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>{c.first_name} {c.last_name}</h4>
                                        <p className="text-[10px] text-zinc-500 font-mono">#{c.id.substring(0,6)}</p>
                                        <div className="absolute bottom-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            {status !== 'new' && <button onClick={(e) => { e.stopPropagation(); updateStatus(c.id, 'prev', status); }} className={`w-6 h-6 rounded-full flex items-center justify-center ${darkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500'}`}><Icons.Left className="w-3 h-3" /></button>}
                                            {status !== 'closed' && <button onClick={(e) => { e.stopPropagation(); updateStatus(c.id, 'next', status); }} className={`w-6 h-6 rounded-full flex items-center justify-center ${darkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400' : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-500'}`}><Icons.Right className="w-3 h-3" /></button>}
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                ))}
            </div>
        )}

        {/* LIST VIEW */}
        {viewMode === 'list' && (
            <div className={`rounded-[1.5rem] shadow-sm border overflow-hidden animate-in fade-in duration-500 ${darkMode ? 'bg-zinc-900 border-zinc-800' : 'bg-white border-zinc-100'}`}>
                <div className={`grid grid-cols-12 px-8 py-4 border-b ${darkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-zinc-50/50 border-zinc-50'}`}>
                    <div className="col-span-4 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Patient</div><div className="col-span-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Region</div><div className="col-span-3 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Risk Level</div><div className="col-span-2 text-[10px] font-bold text-zinc-500 uppercase tracking-widest text-right">Actions</div>
                </div>
                <div className={`divide-y ${darkMode ? 'divide-zinc-800' : 'divide-zinc-50'}`}>
                    {filteredClients.length === 0 ? <div className="p-10 text-center text-zinc-500 text-sm font-bold tracking-wide">No patients found.</div> : filteredClients.map((client) => {
                            const risk = client.manual_risk || 'LOW';
                            const badgeColor = risk === 'CRITICAL' ? 'bg-red-100 text-red-700 border-red-200' : risk === 'MODERATE' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-green-100 text-green-700 border-green-200';
                            return (
                                <div key={client.id} className={`grid grid-cols-12 px-8 py-5 items-center transition-colors group cursor-pointer ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-orange-50/30'}`} onClick={() => router.push(`/admin/cases/${client.id}`)}>
                                    <div className="col-span-4"><h3 className={`font-bold text-sm group-hover:text-orange-600 transition-colors ${darkMode ? 'text-zinc-200' : 'text-zinc-900'}`}>{client.first_name} {client.last_name}</h3><span className="text-[10px] text-zinc-500 font-mono">#{client.id.substring(0,6)}</span></div>
                                    <div className="col-span-3 flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${client.region === 'metro' ? 'bg-purple-500' : 'bg-orange-500'}`}></span><span className="text-xs font-bold text-zinc-500 capitalize">{client.region}</span></div>
                                    <div className="col-span-3"><span className={`text-[9px] font-black px-2 py-1 rounded border uppercase tracking-wider ${badgeColor}`}>{risk}</span></div>
                                    <div className="col-span-2 text-right"><span className="text-xs font-bold text-zinc-400 group-hover:text-orange-600 transition-colors">Open File &rarr;</span></div>
                                </div>
                            );
                        })
                    }
                </div>
            </div>
        )}
      </main>
    </div>
  );
}