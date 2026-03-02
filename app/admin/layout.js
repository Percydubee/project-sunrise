export default function AdminLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen bg-zinc-50">
      {/* THIS RENDERS THE PAGE CONTENT (Dashboard, Case File, etc.) */}
      <div className="flex-1">
        {children}
      </div>

      {/* FOOTER - APPEARS ON EVERY ADMIN PAGE */}
      <footer className="py-8 bg-zinc-50 border-t border-zinc-200 text-center">
        <div className="flex flex-col items-center justify-center gap-1 opacity-60 hover:opacity-100 transition-opacity duration-300">
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-[0.2em]">
              Powered by
            </p>
            <div className="flex items-center gap-2">
                {/* Optional: You can replace this SVG with your actual Logo */}
                <svg fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 text-orange-600">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
                <span className="text-xs font-black text-zinc-900 uppercase tracking-widest hover:text-orange-600 transition-colors cursor-pointer">
                    AfroLink Tech Solutions
                </span>
            </div>
            <p className="text-[9px] text-zinc-300 font-bold mt-2 font-mono">
                System v2.4 • Zimbabwe Region
            </p>
        </div>
      </footer>
    </div>
  );
}