'use client';

import { useState, useEffect, useRef } from 'react';
import { PlusCircle, MessageSquare, Trash2, Send } from 'lucide-react';

type Message = {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string; // JSON string for AI, normal string for User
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
    // Attempt to get a token if the user logged in, otherwise let backend handle or fallback
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-tenant-slug': 'acme', // Hardcoded default for testing isolation, matching seed.js
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // In a pure development environment without UI login, we can optionally bypass by asking backend to use default user,
    // but we adhere strictly to the existing auth mechanism.
    return fetch(url, {
      ...options,
      headers: {
        ...headers,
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
    <div className="flex h-screen bg-gray-50 text-gray-900">
      
      {/* LEFT SIDEBAR */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <button 
            onClick={createNewChat}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
          >
            <PlusCircle size={18} />
            New Chat
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2 mt-2">
            Recent Conversations
          </div>
          {conversations.length === 0 ? (
            <div className="px-2 text-sm text-gray-500">No previous chats.</div>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => loadConversation(conv.id)}
                className={`w-full flex items-center gap-2 text-left px-3 py-3 rounded-lg mb-1 transition-colors ${
                  activeConversationId === conv.id ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                <MessageSquare size={16} className={activeConversationId === conv.id ? 'text-blue-600' : 'text-gray-400'} />
                <span className="truncate text-sm font-medium">{conv.title}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* MAIN CHAT AREA */}
      <div className="flex-1 flex flex-col h-screen max-w-4xl mx-auto p-4">
        <header className="py-4 px-6 mb-4 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-gray-800">
            {activeConversationId 
              ? conversations.find(c => c.id === activeConversationId)?.title || 'Chat'
              : 'New Conversation'}
          </h1>
          <div className="text-sm px-3 py-1 bg-blue-50 text-blue-600 rounded-full font-medium">Enterprise Agent</div>
        </header>

        <main className="flex-1 overflow-y-auto mb-4 bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
              <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center">
                <MessageSquare size={32} />
              </div>
              <p className="text-lg font-medium">How can I help you today?</p>
              <p className="text-sm">Try asking for sales data, leave policies, or charts.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const parsed = parseMessageContent(msg.content);
              return (
                <div key={msg.id} className={`flex flex-col ${msg.role === 'USER' ? 'items-end' : 'items-start'}`}>
                  
                  <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${msg.role === 'USER' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none border border-gray-200'}`}>
                    {msg.role === 'ASSISTANT' && parsed.route && (
                      <div className="text-xs uppercase tracking-wider font-semibold text-gray-500 mb-2 border-b border-gray-200 pb-1 inline-block">
                        Route: {parsed.route}
                      </div>
                    )}
                    
                    <div className="whitespace-pre-wrap">{parsed.text || msg.content}</div>

                    {parsed.chartUrl && (
                      <div className="mt-4 pt-4 border-t border-gray-200/20">
                        <img 
                          src={parsed.chartUrl} 
                          alt="Generated Chart" 
                          className="rounded-lg shadow-md max-w-full h-auto bg-white" 
                        />
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          
          {isLoading && (
            <div className="flex items-start">
              <div className="bg-gray-100 text-gray-800 rounded-2xl rounded-tl-none p-4 shadow-sm border border-gray-200 flex items-center space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                <span className="text-sm font-medium text-gray-500 ml-2">Thinking...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </main>

        {error && (
          <div className="flex justify-center mb-4">
            <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm font-medium border border-red-100">
              Error: {error}
            </div>
          </div>
        )}

        <footer className="bg-white rounded-xl shadow-sm border border-gray-100 p-2">
          <div className="flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask a question..."
              disabled={isLoading}
              className="flex-1 px-4 py-3 bg-transparent text-gray-800 focus:outline-none placeholder-gray-400"
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="p-3 mr-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center justify-center"
            >
              <Send size={20} />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
