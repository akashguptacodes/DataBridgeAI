'use client';

import { useState, useEffect, useRef } from 'react';
import { PlusCircle, MessageSquare, Trash2, Send } from 'lucide-react';
import { apiFetch } from '@/lib/api';

type Message = {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string; // JSON string for AI, normal string for User
  chartUrl?: string | null;
  createdAt: string;
};

type Conversation = {
  id: string;
  title: string;
  updatedAt: string;
};

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

  // Helper to fetch with mock auth if needed (assuming token might be in localStorage, fallback to empty)
  // For tenant isolation, we pass x-tenant-slug
  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    // Strip the api url prefix if it exists, since apiFetch automatically adds it
    const path = url.startsWith(apiUrl) ? url.substring(apiUrl.length) : url;
    
    return apiFetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const fetchConversations = async () => {
    try {
      const res = await fetchWithAuth(`${apiUrl}/conversations`);
      if (res.ok) {
        const data = await res.json();
        setConversations(data);
      }
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
    }
  };

  const loadConversation = async (id: string) => {
    setActiveConversationId(id);
    setMessages([]);
    setError('');

    try {
      const res = await fetchWithAuth(`${apiUrl}/conversations/${id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.error('Failed to load conversation:', err);
    }
  };

  const createNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setError('');
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    let targetConvId = activeConversationId;
    const question = input.trim();
    setInput('');
    setIsLoading(true);
    setError('');

    try {
      // 1. Create a new conversation if none is active
      if (!targetConvId) {
        const convRes = await fetchWithAuth(`${apiUrl}/conversations`, {
          method: 'POST',
          body: JSON.stringify({ title: question.substring(0, 50) }),
        });

        if (!convRes.ok) throw new Error('Failed to create conversation');
        const newConv = await convRes.json();
        targetConvId = newConv.id;
        setActiveConversationId(newConv.id);

        // Optimistically add to list
        setConversations(prev => [newConv, ...prev]);
      }

      // Optimistically add user message to UI
      const userMsg: Message = {
        id: Date.now().toString(),
        role: 'USER',
        content: JSON.stringify({ text: question }),
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, userMsg]);

      // 2. Send message
      const res = await fetchWithAuth(`${apiUrl}/conversations/${targetConvId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ question }),
      });

      if (!res.ok) {
        throw new Error(`Failed to get response (${res.status})`);
      }

      const data = await res.json();

      // The API returns { userMessage, assistantMessage }
      // Update UI with the actual DB messages
      setMessages(prev => {
        // Filter out the optimistic user message and append the real ones
        const filtered = prev.filter(m => m.id !== userMsg.id);
        return [...filtered, data.userMessage, data.assistantMessage];
      });

      // Refresh conversations to update timestamps
      fetchConversations();

    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const parseMessageContent = (content: string) => {
    try {
      return JSON.parse(content);
    } catch (e) {
      return { text: content };
    }
  };

  return (
    <div className="flex h-full overflow-hidden bg-background/50 backdrop-blur-xl w-full">

      {/* LEFT SIDEBAR */}
      <div className="hidden md:flex w-72 bg-gradient-to-b from-gray-50 dark:from-slate-900 to-white dark:to-slate-950 border-r border-border flex-col transition-all duration-300">
        <div className="p-5 border-b border-border">
          <button
            onClick={createNewChat}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-2.5 px-4 rounded-xl font-medium shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <PlusCircle size={18} />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2 mt-2">
            Recent Conversations
          </div>
          {conversations.length === 0 ? (
            <div className="px-2 py-6 text-center text-sm text-muted-foreground">No previous chats.</div>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => loadConversation(conv.id)}
                className={`w-full group flex items-center gap-3 text-left px-4 py-3 rounded-xl mb-2 transition-all duration-200 ${
                  activeConversationId === conv.id 
                    ? 'bg-blue-50/80 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 shadow-sm border border-blue-100/50 dark:border-blue-800/50' 
                    : 'hover:bg-gray-100/50 dark:hover:bg-slate-800 text-muted-foreground border border-transparent'
                }`}
              >
                <div className={`p-1.5 rounded-lg ${activeConversationId === conv.id ? 'bg-blue-100 dark:bg-blue-900' : 'bg-gray-100 dark:bg-slate-800 group-hover:bg-white dark:group-hover:bg-slate-700'}`}>
                  <MessageSquare size={16} className={activeConversationId === conv.id ? 'text-blue-600 dark:text-blue-400' : 'text-muted-foreground'} />
                </div>
                <span className="truncate text-sm font-medium">{conv.title}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* MAIN CHAT AREA */}
      <div className="flex-1 flex flex-col h-full bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] bg-opacity-20 relative">
        <header className="absolute top-0 w-full z-10 py-4 px-6 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-border flex items-center justify-between">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 tracking-tight">
            {activeConversationId
              ? conversations.find(c => c.id === activeConversationId)?.title || 'Chat'
              : 'New Conversation'}
          </h1>
          <div className="text-xs px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-600 rounded-full font-semibold border border-indigo-100/50 flex items-center gap-1.5 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            Enterprise Agent
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 md:px-8 pt-24 pb-32 flex flex-col space-y-8 scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground space-y-6 animate-in fade-in zoom-in duration-500">
              <div className="w-20 h-20 bg-gradient-to-tr from-blue-100 to-indigo-50 dark:from-blue-900/40 dark:to-indigo-900/40 text-indigo-500 dark:text-indigo-400 rounded-3xl flex items-center justify-center shadow-lg shadow-indigo-100/50 dark:shadow-none transform -rotate-6">
                <MessageSquare size={36} className="transform rotate-6" />
              </div>
              <div className="text-center space-y-2">
                <p className="text-2xl font-semibold text-foreground tracking-tight">How can I help you today?</p>
                <p className="text-sm text-muted-foreground">Try asking for sales data, leave policies, or charts.</p>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const parsed = parseMessageContent(msg.content);
              return (
                <div key={msg.id} className={`flex w-full animate-in slide-in-from-bottom-2 fade-in duration-300 ${msg.role === 'USER' ? 'justify-end' : 'justify-start'}`}>

                  <div className={`max-w-[85%] md:max-w-[75%] rounded-3xl p-5 shadow-sm transition-all hover:shadow-md ${
                    msg.role === 'USER' 
                      ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-sm' 
                      : 'bg-card text-foreground rounded-tl-sm border border-border'
                  }`}>
                    {msg.role === 'ASSISTANT' && parsed.route && (
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-indigo-500 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-md">
                          Route: {parsed.route}
                        </span>
                      </div>
                    )}

                    <div className="whitespace-pre-wrap leading-relaxed text-[15px]">{parsed.text || msg.content}</div>

                    {(msg.chartUrl || parsed.chartUrl) && (
                      <div className="mt-4 p-2 bg-muted/30 rounded-2xl border border-border/50">
                        <img
                          src={msg.chartUrl || parsed.chartUrl}
                          alt="Generated Chart"
                          className="rounded-xl shadow-sm w-full h-auto bg-white/10 object-contain hover:scale-[1.02] transition-transform duration-300 cursor-zoom-in"
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {isLoading && (
            <div className="flex w-full justify-start animate-in fade-in duration-300">
              <div className="bg-card text-foreground rounded-3xl rounded-tl-sm p-5 shadow-sm border border-border flex items-center space-x-3">
                <div className="flex gap-1.5">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }}></div>
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
                </div>
                <span className="text-sm font-medium text-muted-foreground">Processing request...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </main>

        {error && (
          <div className="absolute top-20 left-1/2 -translate-x-1/2 z-20 animate-in slide-in-from-top-4 fade-in">
            <div className="bg-red-50/90 dark:bg-red-950/90 backdrop-blur text-red-600 dark:text-red-400 px-5 py-2.5 rounded-full text-sm font-medium border border-red-100 dark:border-red-900 shadow-lg flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500"></span>
              {error}
            </div>
          </div>
        )}

        <footer className="absolute bottom-6 w-full px-4 md:px-8 z-10">
          <div className="max-w-4xl mx-auto flex items-end gap-2 bg-background rounded-3xl shadow-xl shadow-gray-200/50 dark:shadow-none border border-border p-2 pl-4 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-300 transition-all">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Message your enterprise agent..."
              disabled={isLoading}
              rows={1}
              className="flex-1 py-3 bg-transparent text-foreground focus:outline-none placeholder:text-muted-foreground resize-none max-h-32 min-h-[44px]"
              style={{ overflow: 'hidden' }}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white rounded-2xl shadow-md transition-all transform hover:scale-105 disabled:hover:scale-100 flex items-center justify-center shrink-0 h-12 w-12"
            >
              <Send size={18} className="mr-0.5" />
            </button>
          </div>
          <div className="text-center mt-3 text-[11px] text-gray-400 font-medium tracking-wide">
            DataBridgeAI can make mistakes. Consider verifying important information.
          </div>
        </footer>
      </div>
    </div>
  );
}
