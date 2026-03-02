'use client';
import { createBrowserClient } from '@supabase/ssr'; // <-- The correct, modern import
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function CasesPage() {
  const [user, setUser] = useState(null);
  const router = useRouter();
  
  // Initialize the client correctly
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  useEffect(() => {
    const getUser = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      
      if (error || !user) {
        // If not logged in, bounce them back to login
        router.push('/login');
      } else {
        setUser(user);
      }
    };
    getUser();
  }, [supabase, router]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <p className="text-zinc-400 font-bold animate-pulse">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="p-8 bg-zinc-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
            <div>
                <h1 className="text-3xl font-black text-zinc-900 tracking-tighter">CASE MANAGEMENT</h1>
                <p className="text-zinc-500 text-sm">Welcome, <span className="font-bold text-orange-600">{user.email}</span></p>
            </div>
            
            <button 
                onClick={async () => {
                await supabase.auth.signOut();
                window.location.href = '/login';
                }}
                className="bg-zinc-200 hover:bg-zinc-300 text-zinc-900 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-colors"
            >
                Sign Out
            </button>
        </header>

        <div className="bg-white p-12 rounded-[2rem] shadow-sm border border-zinc-100 text-center">
            <div className="text-6xl mb-4">📂</div>
            <h2 className="text-xl font-bold text-zinc-900">No Active Cases</h2>
            <p className="text-zinc-400 mt-2">The system is ready for new entries.</p>
        </div>
      </div>
    </div>
  );
}