"use client";

import { useState, useEffect } from "react";
import { Copy, Plus, Trash2, Key, Server, Terminal, TerminalSquare } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { format } from "date-fns";

export default function DeveloperSettings() {
  const [keys, setKeys] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKey, setNewKey] = useState<any>(null);

  useEffect(() => {
    fetchKeys();
  }, []);

  const fetchKeys = async () => {
    try {
      const res = await apiFetch("/developer/keys");
      if (res.ok) {
        const data = await res.json();
        setKeys(data);
      } else {
        toast.error("Failed to load API keys");
      }
    } catch (e) {
      toast.error("Failed to load API keys");
    } finally {
      setLoading(false);
    }
  };

  const generateKey = async () => {
    try {
      const res = await apiFetch("/developer/keys", { 
        method: "POST", 
        body: JSON.stringify({ name: "Claude Desktop Key" }) 
      });
      if (res.ok) {
        const data = await res.json();
        setNewKey(data);
        setKeys((prev) => [...prev, data]);
        toast.success("API Key generated");
      } else {
        toast.error("Failed to generate key");
      }
    } catch (e) {
      toast.error("Failed to generate key");
    }
  };

  const deleteKey = async (id: string) => {
    try {
      const res = await apiFetch(`/developer/keys/${id}`, { method: "DELETE" });
      if (res.ok) {
        setKeys(keys.filter((k) => k.id !== id));
        toast.success("API Key deleted");
      } else {
        toast.error("Failed to delete key");
      }
    } catch (e) {
      toast.error("Failed to delete key");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Developer Hub</h1>
        <p className="text-gray-400">
          Manage your API keys to connect DataBridgeAI tools to external clients like Claude Desktop.
        </p>
      </div>

      {newKey && (
        <div className="bg-emerald-950/30 border border-emerald-900/50 p-6 rounded-xl space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 font-medium">
            <Key className="w-5 h-5" />
            New API Key Generated!
          </div>
          <p className="text-sm text-gray-300">
            Please copy this key now. For security reasons, you will <strong>never</strong> be able to see it again.
          </p>
          <div className="flex items-center gap-3">
            <code className="bg-black/50 px-4 py-3 rounded-lg flex-1 text-emerald-400 font-mono text-sm break-all">
              {newKey.key}
            </code>
            <button
              onClick={() => copyToClipboard(newKey.key)}
              className="p-3 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white transition-colors"
            >
              <Copy className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">API Keys</h2>
          <button
            onClick={generateKey}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium text-sm"
          >
            <Plus className="w-4 h-4" />
            Generate New Key
          </button>
        </div>

        <div className="divide-y divide-neutral-800">
          {loading ? (
            <div className="p-6 text-center text-gray-500">Loading keys...</div>
          ) : keys.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Key className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>No API keys generated yet.</p>
            </div>
          ) : (
            keys.map((k) => (
              <div key={k.id} className="p-6 flex items-center justify-between hover:bg-neutral-800/30 transition-colors">
                <div>
                  <h3 className="font-medium text-white">{k.name}</h3>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-4">
                    <span>Created {format(new Date(k.createdAt), "MMM d, yyyy")}</span>
                    <span>Last used: {k.lastUsed ? format(new Date(k.lastUsed), "MMM d, yyyy") : "Never"}</span>
                  </div>
                </div>
                <button
                  onClick={() => deleteKey(k.id)}
                  className="p-2 text-red-400 hover:bg-red-950 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-indigo-400" />
            Claude Desktop & Cursor Connection
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            To connect DataBridgeAI to your local Claude Desktop or Cursor IDE, you can use the official MCP proxy. No downloads required!
          </p>
        </div>
        
        <p className="text-sm text-gray-400 mt-4">
          Simply copy this configuration into your 
          <code className="text-xs bg-black/40 px-2 py-0.5 rounded mx-1">claude_desktop_config.json</code> or use the same URL and Headers in your Cursor MCP settings.
        </p>

        <div className="relative group">
          <button
            onClick={() => copyToClipboard(`{
  "mcpServers": {
    "DataBridgeAI_Database": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/proxy", "${process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '') : 'https://your-ai-service.com'}/mcp/database"],
      "env": { "AUTHORIZATION": "Bearer YOUR_API_KEY_HERE" }
    },
    "DataBridgeAI_Documents": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/proxy", "${process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '') : 'https://your-ai-service.com'}/mcp/documents"],
      "env": { "AUTHORIZATION": "Bearer YOUR_API_KEY_HERE" }
    },
    "DataBridgeAI_Charts": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/proxy", "${process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '') : 'https://your-ai-service.com'}/mcp/charts"],
      "env": { "AUTHORIZATION": "Bearer YOUR_API_KEY_HERE" }
    }
  }
}`)}
            className="absolute top-4 right-4 p-2 bg-neutral-800 hover:bg-neutral-700 text-gray-300 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Copy className="w-4 h-4" />
          </button>
          <pre className="bg-black p-4 rounded-xl overflow-x-auto text-sm text-gray-300 font-mono">
            {`{
  "mcpServers": {
    "DataBridgeAI_Database": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/proxy", "${process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '') : 'https://your-ai-service.com'}/mcp/database"],
      "env": { "AUTHORIZATION": "Bearer YOUR_API_KEY_HERE" }
    },
    "DataBridgeAI_Documents": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/proxy", "${process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '') : 'https://your-ai-service.com'}/mcp/documents"],
      "env": { "AUTHORIZATION": "Bearer YOUR_API_KEY_HERE" }
    },
    "DataBridgeAI_Charts": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/proxy", "${process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '') : 'https://your-ai-service.com'}/mcp/charts"],
      "env": { "AUTHORIZATION": "Bearer YOUR_API_KEY_HERE" }
    }
  }
}`}
          </pre>
        </div>
      </div>
    </div>
  );
}
