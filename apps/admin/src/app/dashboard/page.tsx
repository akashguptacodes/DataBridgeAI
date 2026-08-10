'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { apiFetch } from '@/lib/api';
import { LogOut, Users, Settings, Database, PlusCircle, X, Trash2 } from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();
  
  const [tenants, setTenants] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTenantEmail, setNewTenantEmail] = useState('');
  const [newTenantSlug, setNewTenantSlug] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'PLATFORM_ADMIN')) {
      router.replace('/login');
    } else if (isAuthenticated && user?.role === 'PLATFORM_ADMIN') {
      fetchTenants();
    }
  }, [authLoading, isAuthenticated, user, router]);

  const fetchTenants = async () => {
    try {
      setIsLoading(true);
      const res = await apiFetch('/admin/tenants');
      if (res.ok) {
        const data = await res.json();
        setTenants(data.data || []);
      }
    } catch (err) {
      console.error('Failed to fetch tenants', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsCreating(true);

    try {
      const res = await apiFetch('/admin/tenants', {
        method: 'POST',
        body: JSON.stringify({ email: newTenantEmail, slug: newTenantSlug }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setNewTenantEmail('');
        setNewTenantSlug('');
        fetchTenants(); // Refresh the list
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to create tenant');
      }
    } catch (err) {
      setError('An error occurred while creating the tenant');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteTenant = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete the tenant "${name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const res = await apiFetch(`/admin/tenants/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchTenants();
      } else {
        alert('Failed to delete tenant');
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred');
    }
  };

  if (authLoading || !isAuthenticated || user?.role !== 'PLATFORM_ADMIN') {
    return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">Loading admin portal...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white tracking-tight">Platform Admin</h1>
        </div>
        <div className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            <a href="#" className="flex items-center gap-3 px-3 py-2 bg-slate-800 text-white rounded-md">
              <Database size={18} /> Tenants
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 hover:text-white rounded-md transition-colors opacity-50 cursor-not-allowed">
              <Users size={18} /> Users
            </a>
            <a href="#" className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 hover:text-white rounded-md transition-colors opacity-50 cursor-not-allowed">
              <Settings size={18} /> Settings
            </a>
          </nav>
        </div>
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">{user.name}</span>
            <button onClick={handleLogout} className="text-slate-400 hover:text-white" title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Tenants Overview</h2>
            <p className="text-slate-500 mt-1">Manage platform tenants and their resources.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-sm"
          >
            <PlusCircle size={18} /> New Tenant
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-sm font-medium mb-1">Total Tenants</div>
            <div className="text-3xl font-bold text-slate-800">{isLoading ? '-' : tenants.length}</div>
          </div>
        </div>

        {/* Tenants Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm font-medium">
                <th className="px-6 py-4">Tenant Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Slug</th>
                <th className="px-6 py-4">Members</th>
                <th className="px-6 py-4">Created</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading tenants...</td>
                </tr>
              ) : tenants.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">No tenants found. Create one to get started.</td>
                </tr>
              ) : (
                tenants.map(tenant => (
                  <tr key={tenant.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-800">{tenant.name}</td>
                    <td className="px-6 py-4 text-slate-500">{tenant.email}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-sm">{tenant.slug}</td>
                    <td className="px-6 py-4 text-slate-500">{tenant._count?.members || 0}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{new Date(tenant.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleDeleteTenant(tenant.id, tenant.name)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete Tenant"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Tenant Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">Create New Tenant</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateTenant} className="p-6">
              {error && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm">
                  {error}
                </div>
              )}
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tenant Email</label>
                  <input
                    type="email"
                    required
                    value={newTenantEmail}
                    onChange={(e) => setNewTenantEmail(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="admin@company.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Subdomain Slug</label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      required
                      value={newTenantSlug}
                      onChange={(e) => setNewTenantSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="acme"
                    />
                    <span className="px-3 py-2 bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg text-slate-500 text-sm">
                      .localhost:3000
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Only lowercase letters, numbers, and hyphens.</p>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors"
                >
                  {isCreating ? 'Creating...' : 'Create Tenant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
