'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { PageHeader } from "@/components/layout/page-header";
import { PageContainer } from "@/components/layout/page-container";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { apiFetch } from '@/lib/api';

export default function SettingsPage() {
  const [activeMenu, setActiveMenu] = useState<'General' | 'Database Connection' | 'Profile' | 'Account'>('General');
  const [activeTab, setActiveTab] = useState<'string' | 'fields'>('string');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Tenant State
  const [tenantName, setTenantName] = useState('');

  // Form State
  const [connectionString, setConnectionString] = useState('');
  const [dbConfig, setDbConfig] = useState({
    databaseType: 'POSTGRES',
    host: '',
    port: '5432',
    databaseName: '',
    username: '',
    password: '',
    sslEnabled: true
  });
  
  const [isConnected, setIsConnected] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();

  // Update active tab when URL changes
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'general') setActiveMenu('General');
    if (tab === 'database') setActiveMenu('Database Connection');
  }, [searchParams]);

  useEffect(() => {
    fetchTenantSettings();
    fetchDbSettings();
  }, []);

  const fetchTenantSettings = async () => {
    try {
      const res = await apiFetch('/settings/tenant');
      if (res.ok) {
        const data = await res.json();
        if (data.tenant) {
          setTenantName(data.tenant.name);
        }
      }
    } catch (err) {
      console.error('Failed to load tenant settings:', err);
    }
  };

  const fetchDbSettings = async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch('/settings/database');
      if (res.ok) {
        const data = await res.json();
        if (data.connected && data.data) {
          setIsConnected(true);
          setDbConfig({
            databaseType: data.data.databaseType || 'POSTGRES',
            host: data.data.host || '',
            port: data.data.port?.toString() || '5432',
            databaseName: data.data.databaseName || '',
            username: data.data.username || '',
            password: '••••••••', // Masked by backend, but we show dots
            sslEnabled: data.data.sslEnabled ?? true
          });
          // Reconstruct connection string for display
          if (data.data.host) {
            setConnectionString(`${data.data.databaseType === 'POSTGRES' ? 'postgresql' : 'mysql'}://${data.data.username}:••••••••@${data.data.host}:${data.data.port}/${data.data.databaseName}${data.data.sslEnabled ? '?sslmode=require' : ''}`);
          }
        }
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectionStringChange = (val: string) => {
    setConnectionString(val);
    
    // Attempt to parse standard URI (e.g., postgresql://user:pass@host:5432/dbname?sslmode=require)
    try {
      // Don't parse masked strings
      if (val.includes('••••••••')) return;
      
      const url = new URL(val);
      const protocol = url.protocol.replace(':', '');
      
      let dbType = 'POSTGRES';
      if (protocol === 'mysql') dbType = 'MYSQL';
      if (protocol === 'sqlserver') dbType = 'SQLSERVER';
      if (protocol === 'mongodb' || protocol === 'mongodb+srv') dbType = 'MONGODB';

      setDbConfig({
        databaseType: dbType,
        host: url.hostname,
        port: url.port || (dbType === 'POSTGRES' ? '5432' : dbType === 'MYSQL' ? '3306' : dbType === 'MONGODB' ? '27017' : '1433'),
        databaseName: url.pathname.replace('/', ''),
        username: url.username,
        password: url.password,
        sslEnabled: url.searchParams.get('sslmode') === 'require' || url.searchParams.get('ssl') === 'true'
      });
    } catch (e) {
      // Invalid URL, user is still typing, just ignore
    }
  };

  const handleConfigChange = (key: keyof typeof dbConfig, value: string | boolean) => {
    setDbConfig(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    
    // If password is still the masked dots, block save or inform user
    if (dbConfig.password === '••••••••') {
      setSaveStatus({ type: 'error', message: 'Please re-enter your password before saving changes.' });
      setIsSaving(false);
      return;
    }

    try {
      const res = await apiFetch('/settings/database', {
        method: 'POST',
        body: JSON.stringify(dbConfig)
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to save connection');
      
      setSaveStatus({ type: 'success', message: 'Database connection saved successfully.' });
      fetchDbSettings();
    } catch (err: any) {
      setSaveStatus({ type: 'error', message: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader 
        title="Settings" 
        description="Manage your account settings and preferences." 
      />
      
      <div className="w-full max-w-4xl mx-auto">
        <div className="space-y-6">
          {activeMenu === 'General' && (
            <div>
              <div>
                <h3 className="text-lg font-medium text-foreground">General Workspace Settings</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Manage your organization details and workspace preferences.
                </p>
              </div>
              <Separator />
              
              <div className="mt-6 max-w-2xl space-y-6">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Organization Name</label>
                  <input 
                    type="text" 
                    value={tenantName}
                    onChange={(e) => setTenantName(e.target.value)}
                    className="w-full bg-background border border-border rounded-md shadow-sm px-4 py-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-foreground placeholder:text-muted-foreground"
                  />
                  <p className="text-xs text-muted-foreground mt-2">This is your company's visible name across the workspace.</p>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      setIsSaving(true);
                      setSaveStatus(null);
                      try {
                        const res = await apiFetch('/settings/tenant', {
                          method: 'PUT',
                          body: JSON.stringify({ name: tenantName })
                        });
                        if (!res.ok) throw new Error('Failed to update tenant');
                        setSaveStatus({ type: 'success', message: 'Workspace name updated successfully.' });
                      } catch (err: any) {
                        setSaveStatus({ type: 'error', message: err.message });
                      } finally {
                        setIsSaving(false);
                      }
                    }}
                    disabled={isSaving}
                    className="bg-blue-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
                
                {saveStatus && activeMenu === 'General' && (
                  <div className={`p-4 rounded-md text-sm ${saveStatus.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    {saveStatus.message}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeMenu === 'Database Connection' && (
            <div>
              <div>
                <h3 className="text-lg font-medium text-foreground">Database Connection</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Connect your database to allow the Enterprise AI Agent to query your data.
            </p>
            {isConnected && !isLoading && (
              <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mb-2">
                <span className="w-2 h-2 mr-1.5 bg-green-500 rounded-full"></span>
                Connected
              </div>
            )}
          </div>
          <Separator />
          
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : (
            <div className="space-y-6 max-w-2xl">
              
              <div className="flex space-x-4 border-b border-border">
                <button
                  className={`py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'string' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                  onClick={() => setActiveTab('string')}
                >
                  Connection String
                </button>
                <button
                  className={`py-2 px-1 border-b-2 text-sm font-medium ${activeTab === 'fields' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                  onClick={() => setActiveTab('fields')}
                >
                  Individual Fields
                </button>
              </div>

              {activeTab === 'string' ? (
                <div className="space-y-4">
                  <label className="block text-sm font-medium text-foreground">Paste Connection URI</label>
                  <input 
                    type="text" 
                    value={connectionString}
                    onChange={(e) => handleConnectionStringChange(e.target.value)}
                    placeholder="postgresql://username:password@hostname:5432/databasename" 
                    className="w-full bg-background border border-border rounded-md shadow-sm px-4 py-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-foreground placeholder:text-muted-foreground"
                  />
                  <p className="text-xs text-muted-foreground">We will automatically parse this string into the individual fields.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                  <div className="sm:col-span-3">
                    <label className="block text-sm font-medium text-foreground">Engine</label>
                    <select 
                      value={dbConfig.databaseType}
                      onChange={(e) => handleConfigChange('databaseType', e.target.value)}
                      className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-foreground"
                    >
                      <option value="POSTGRES">PostgreSQL</option>
                      <option value="MYSQL">MySQL</option>
                      <option value="SQLSERVER">SQL Server</option>
                      <option value="MONGODB">MongoDB</option>
                    </select>
                  </div>
                  
                  <div className="sm:col-span-4">
                    <label className="block text-sm font-medium text-foreground">Host</label>
                    <input 
                      type="text" 
                      value={dbConfig.host}
                      onChange={(e) => handleConfigChange('host', e.target.value)}
                      className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-foreground" 
                    />
                  </div>
                  
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-foreground">Port</label>
                    <input 
                      type="text" 
                      value={dbConfig.port}
                      onChange={(e) => handleConfigChange('port', e.target.value)}
                      className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-foreground" 
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-sm font-medium text-foreground">Database Name</label>
                    <input 
                      type="text" 
                      value={dbConfig.databaseName}
                      onChange={(e) => handleConfigChange('databaseName', e.target.value)}
                      className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-foreground" 
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-sm font-medium text-foreground">Username</label>
                    <input 
                      type="text" 
                      value={dbConfig.username}
                      onChange={(e) => handleConfigChange('username', e.target.value)}
                      className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-foreground" 
                    />
                  </div>

                  <div className="sm:col-span-6">
                    <label className="block text-sm font-medium text-foreground">Password</label>
                    <input 
                      type="password" 
                      value={dbConfig.password}
                      onChange={(e) => handleConfigChange('password', e.target.value)}
                      className="mt-1 block w-full bg-background border border-border rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-foreground" 
                    />
                  </div>

                  <div className="sm:col-span-6 flex items-center">
                    <input 
                      id="sslEnabled" 
                      type="checkbox" 
                      checked={dbConfig.sslEnabled}
                      onChange={(e) => handleConfigChange('sslEnabled', e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-border bg-background rounded" 
                    />
                    <label htmlFor="sslEnabled" className="ml-2 block text-sm text-foreground">
                      Require SSL (Recommended)
                    </label>
                  </div>
                </div>
              )}

              {saveStatus && (
                <div className={`p-4 rounded-md text-sm ${saveStatus.type === 'success' ? 'bg-green-500/10 text-green-700 dark:text-green-400' : 'bg-red-500/10 text-red-700 dark:text-red-400'}`}>
                  {saveStatus.message}
                </div>
              )}

              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-blue-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  {isSaving ? 'Saving...' : 'Save Connection'}
                </button>
              </div>

            </div>
          )}
          </div>
          )}

          {activeMenu !== 'General' && activeMenu !== 'Database Connection' && (
            <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-gray-200 rounded-lg">
              <h3 className="text-lg font-medium text-gray-900">{activeMenu} Settings</h3>
              <p className="text-sm text-gray-500 mt-2">This configuration module is coming soon.</p>
            </div>
          )}

        </div>
      </div>
    </PageContainer>
  );
}
