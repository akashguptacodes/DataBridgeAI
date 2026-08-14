import { AlertTriangle, Globe2, Building2, ExternalLink } from 'lucide-react';
import Link from 'next/link';

export default function MissingTenantPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 relative">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />
        
        <div className="p-8 md:p-12 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mb-8 rotate-3 shadow-inner">
            <Building2 className="w-10 h-10 text-blue-600 -rotate-3" />
          </div>
          
          <h1 className="text-3xl font-bold text-slate-800 mb-3 tracking-tight">
            Tenant Subdomain Required
          </h1>
          
          <p className="text-slate-500 mb-8 leading-relaxed">
            You have accessed the core platform router. To log into your workspace, you must use your company's dedicated subdomain.
          </p>

          <div className="w-full bg-slate-50 rounded-xl p-5 border border-slate-200 mb-8 text-left">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider mb-3">Example Usage</h3>
            <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
              <Globe2 className="w-5 h-5 text-slate-400" />
              <code className="text-blue-600 font-mono">https://<span className="text-indigo-600 font-bold">your-company</span>.databridge.ai</code>
            </div>
            <p className="text-xs text-slate-500 mt-3 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              If you don't know your subdomain, contact your IT administrator.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <a 
              href={process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"} 
              className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-medium transition-all shadow-sm hover:shadow-md"
            >
              Back to Homepage
            </a>
            <a 
              href={`${process.env.NEXT_PUBLIC_ADMIN_URL || "http://localhost:3001"}/login`}
              className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 py-3 px-6 rounded-xl font-medium transition-all"
            >
              Admin Login <ExternalLink className="w-4 h-4 text-slate-400" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
