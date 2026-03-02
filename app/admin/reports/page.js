'use client';
import { createBrowserClient } from '@supabase/ssr';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const Icons = {
  Back: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>,
  Mail: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>,
  Download: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>,
  Check: ({ className }) => <svg fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
};

export default function ReportsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [stats, setStats] = useState(null);
  const [authorized, setAuthorized] = useState(false);
  
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  useEffect(() => {
    const checkAccess = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      // Fetch user role from Team table
      const { data: teamMember } = await supabase.from('team').select('*').eq('email', user?.email).single();
      
      if (!teamMember || teamMember.permission_level !== 'admin') {
          // KICK THEM OUT if not admin
          alert("Access Denied: Admins Only");
          router.push('/admin/dashboard');
      } else {
          setAuthorized(true);
      }
    };
    checkAccess();
  }, []);

  useEffect(() => {
    generateReportData();
  }, []);

  const generateReportData = async () => {
    // 1. Get all clients
    const { data: clients } = await supabase.from('clients').select('*');
    
    // 2. Filter for THIS MONTH
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const newThisMonth = clients.filter(c => {
        const d = new Date(c.created_at);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const activeCases = clients.filter(c => c.status === 'active');
    const closedThisMonth = clients.filter(c => c.status === 'closed'); 

    // 3. Risk Breakdown
    const riskCounts = { Critical: 0, Moderate: 0, Low: 0 };
    newThisMonth.forEach(c => {
        const r = c.manual_risk || 'Low';
        const key = r.charAt(0).toUpperCase() + r.slice(1).toLowerCase();
        if (riskCounts[key] !== undefined) riskCounts[key]++;
    });

    // 4. Region Breakdown
    const regionCounts = { Metro: 0, West: 0, North: 0 };
    newThisMonth.forEach(c => {
        const r = c.region || 'Metro';
        const key = r.charAt(0).toUpperCase() + r.slice(1).toLowerCase();
        if (regionCounts[key] !== undefined) regionCounts[key]++;
    });

    setStats({
        monthName: now.toLocaleString('default', { month: 'long' }),
        year: currentYear,
        totalNew: newThisMonth.length,
        totalActive: activeCases.length,
        totalClosed: closedThisMonth.length,
        riskData: [
            { name: 'Low', val: riskCounts.Low, color: '#10B981' },
            { name: 'Moderate', val: riskCounts.Moderate, color: '#F97316' },
            { name: 'Critical', val: riskCounts.Critical, color: '#EF4444' }
        ],
        regionData: [
            { name: 'Metro', val: regionCounts.Metro },
            { name: 'West', val: regionCounts.West },
            { name: 'North', val: regionCounts.North },
        ]
    });
    setLoading(false);
  };

  const handleEmailReport = async () => {
    setSending(true);
    
    // PREPARE DATA FOR EMAIL
    // NOTE: We use the safe copying method here too if we need to sort
    const topRegion = [...stats.regionData].sort((a,b) => b.val - a.val)[0];
    const criticalCount = stats.riskData.find(r => r.name === 'Critical').val;

    const reportBody = `
      SUBJECT: Monthly Clinical Report - ${stats.monthName} ${stats.year}
      TO: projects@thesunriseproject.org
      
      EXECUTIVE SUMMARY:
      ------------------
      • New Intakes: ${stats.totalNew}
      • Active Caseload: ${stats.totalActive}
      • Critical Risks Identified: ${criticalCount}
      
      REGIONAL BREAKDOWN:
      • Metro: ${stats.regionData[0].val}
      • West: ${stats.regionData[1].val}
      • North: ${stats.regionData[2].val}
      
      INSIGHT:
      Primary volume source: ${topRegion.name} (${topRegion.val} cases)
      
      Generated by AfroLink Tech Solutions System v2.4
    `;

    console.log("SENDING EMAIL TO SERVER:", reportBody);

    await new Promise(r => setTimeout(r, 2000)); // Simulate SMTP delay
    
    setSending(false);
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  if (!authorized) return <div className="p-20 text-center font-bold">Checking Permissions...</div>;

  if (loading) return <div className="min-h-screen bg-zinc-50 flex items-center justify-center font-bold text-zinc-400">GENERATING REPORT...</div>;

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 p-8">
      
      {/* HEADER */}
      <div className="max-w-4xl mx-auto mb-10 flex justify-between items-end">
        <div>
            <Link href="/admin/dashboard" className="flex items-center gap-2 text-zinc-400 hover:text-orange-600 font-bold text-xs uppercase tracking-wider mb-4 transition-colors">
                <Icons.Back className="w-4 h-4" /> Dashboard
            </Link>
            <h1 className="text-3xl font-black text-zinc-900">Monthly Operations Report</h1>
            <p className="text-zinc-500 font-medium">{stats.monthName} {stats.year}</p>
        </div>
        <div className="flex gap-3">
            <button className="flex items-center gap-2 px-6 py-3 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-900 rounded-xl font-bold text-xs uppercase tracking-wider transition-all">
                <Icons.Download className="w-4 h-4" /> PDF
            </button>
            <button onClick={handleEmailReport} disabled={sending || sent} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all text-white shadow-lg ${sent ? 'bg-green-600' : 'bg-zinc-900 hover:bg-black'}`}>
                {sending ? 'Sending...' : sent ? <><Icons.Check className="w-4 h-4" /> Sent</> : <><Icons.Mail className="w-4 h-4" /> Email to HQ</>}
            </button>
        </div>
      </div>

      {/* REPORT CONTENT */}
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* KPI CARDS */}
        <div className="grid grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">New Intakes</p>
                <p className="text-4xl font-black text-zinc-900">{stats.totalNew}</p>
                <p className="text-xs text-green-600 font-bold mt-2">This Month</p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Active Caseload</p>
                <p className="text-4xl font-black text-blue-600">{stats.totalActive}</p>
                <p className="text-xs text-blue-400 font-bold mt-2">Current Total</p>
            </div>
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-zinc-100">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">Critical Incidents</p>
                <p className="text-4xl font-black text-red-600">{stats.riskData.find(r => r.name === 'Critical').val}</p>
                <p className="text-xs text-red-400 font-bold mt-2">Requires Review</p>
            </div>
        </div>

        {/* VISUALS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* REGION CHART */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-100">
                <h3 className="text-sm font-black uppercase tracking-widest text-zinc-900 mb-6">Intake by Region</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={stats.regionData}>
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                            <YAxis hide />
                            <Tooltip cursor={{fill: '#f4f4f5'}} contentStyle={{borderRadius: '10px', border: 'none'}} />
                            <Bar dataKey="val" radius={[6, 6, 0, 0]}>
                                {stats.regionData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === 0 ? '#8B5CF6' : index === 1 ? '#F97316' : '#3B82F6'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* RISK BREAKDOWN */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-100">
                <h3 className="text-sm font-black uppercase tracking-widest text-zinc-900 mb-6">Risk Distribution</h3>
                <div className="space-y-4">
                    {stats.riskData.map(r => (
                        <div key={r.name}>
                            <div className="flex justify-between text-xs font-bold mb-1">
                                <span className="text-zinc-600">{r.name} Risk</span>
                                <span className="text-zinc-900">{r.val} Cases</span>
                            </div>
                            <div className="w-full h-3 bg-zinc-100 rounded-full overflow-hidden">
                                <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${stats.totalNew > 0 ? (r.val / stats.totalNew) * 100 : 0}%`, backgroundColor: r.color }}></div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-8 p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">AI Insight</p>
                    <p className="text-xs text-zinc-600 font-medium leading-relaxed">
                        Risk levels are {stats.riskData.find(r => r.name === 'Critical').val > 2 ? 'elevated' : 'stable'} this month. 
                        {/* FIX IS HERE: We use [...array].sort() to create a copy before sorting */}
                        Primary intake volume is coming from the {[...stats.regionData].sort((a,b) => b.val - a.val)[0].name} region.
                    </p>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
}