'use client';
import { useState, useEffect } from 'react';
import { createBrowserClient } from '@supabase/ssr'; // <-- CHANGED THIS IMPORT

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [supabase, setSupabase] = useState(null);

  useEffect(() => {
    // We now use createBrowserClient which automatically handles Cookies!
    const client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    setSupabase(client);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!supabase) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password,
      });

      if (error) {
        setError("Access Denied: " + error.message);
        setLoading(false);
      } else if (data?.user) {
        // SUCCESS!
        // Force a hard redirect to the dashboard
        window.location.href = '/admin/dashboard'; 
      }
    } catch (err) {
      setError("System error.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-6">
      <div className="max-w-md w-full bg-white p-12 rounded-[3rem] shadow-2xl text-center">
        <img src="/assets/logo.png" alt="Project Sunrise" className="h-20 mx-auto mb-8 object-contain" />
        
        <form onSubmit={handleLogin} className="space-y-4 text-left">
          <div>
            <label htmlFor="email" className="text-[10px] font-bold uppercase text-zinc-400 pl-2">Email</label>
            <input 
              id="email"
              name="email"
              type="email" 
              autoComplete="email"
              className="w-full p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-200 outline-none focus:border-orange-500 transition-all mt-1 font-bold text-zinc-900"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div>
            <label htmlFor="password" className="text-[10px] font-bold uppercase text-zinc-400 pl-2">Password</label>
            <input 
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="w-full p-4 rounded-2xl bg-zinc-50 border-2 border-zinc-200 outline-none focus:border-orange-500 transition-all mt-1 font-bold text-zinc-900"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className={`text-xs font-bold px-2 py-2 rounded-lg text-center ${error.includes('Success') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
              {error}
            </p>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-orange-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-orange-700 disabled:opacity-50 shadow-lg shadow-orange-200 transition-all hover:scale-[1.02]"
          >
            {loading ? 'Verifying...' : 'Access Dashboard'}
          </button>
        </form>

        <div className="mt-10 pt-6 border-t border-zinc-100">
            <p className="text-[9px] font-black uppercase tracking-widest text-zinc-300">
                Powered by AfroLink Tech Solutions
            </p>
        </div>
      </div>
    </div>
  );
}