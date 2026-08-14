import Link from 'next/link';

export default function PublicLandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center">
      <header className="text-center space-y-4 max-w-2xl px-4">
        <h1 className="text-5xl font-extrabold tracking-tight text-blue-900">DataBridge AI</h1>
        <p className="text-xl text-slate-600">The Enterprise AI Analytics Platform.</p>
      </header>
      
      <main className="mt-12 flex space-x-4">
        <a 
          href={`${process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}/login`}
          className="px-6 py-3 bg-slate-200 text-slate-800 font-medium rounded-lg hover:bg-slate-300 transition-colors shadow-sm"
        >
          Platform Admin
        </a>
        <div className="px-6 py-3 border border-slate-300 text-slate-500 font-medium rounded-lg bg-white shadow-sm cursor-not-allowed">
          Login to your workspace via tenant subdomain on port 3002
        </div>
      </main>
      
      <footer className="mt-24 text-sm text-slate-400">
        &copy; {new Date().getFullYear()} DataBridge AI. All rights reserved.
      </footer>
    </div>
  );
}
