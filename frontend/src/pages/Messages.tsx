import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../lib/api';
import type { Conversation, Message, User } from '../types';
import { Send, Search, MessageCircle, ArrowLeft } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function timeAgo(dateStr: string | null) {
  if (!dateStr) return '';
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return 'now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export default function Messages() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      loadMessages(selectedUser.id);
      const interval = setInterval(() => loadMessages(selectedUser.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedUser?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const res = await api.get('/api/messages/conversations');
      setConversations(res.data);
    } catch (err) { /* ignore */ }
    setLoading(false);
  };

  const loadMessages = async (userId: number) => {
    try {
      const res = await api.get(`/api/messages/${userId}`);
      setMessages(res.data);
    } catch (err) { /* ignore */ }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;
    try {
      const res = await api.post('/api/messages/', {
        receiver_id: selectedUser.id,
        content: newMessage,
      });
      setMessages(prev => [...prev, res.data]);
      setNewMessage('');
      loadConversations();
    } catch (err) { /* ignore */ }
  };

  const handleSearch = async (query: string) => {
    setSearch(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    try {
      const res = await api.get('/api/users/', { params: { search: query } });
      setSearchResults(res.data.filter((u: User) => u.id !== user?.id));
    } catch (err) { /* ignore */ }
  };

  const startConversation = (u: User) => {
    setSelectedUser(u);
    setSearch('');
    setSearchResults([]);
  };

  return (
    <div className={`${colors.bgCard} rounded-2xl border ${colors.border} overflow-hidden`} style={{ height: 'calc(100vh - 8rem)' }}>
      <div className="flex h-full">
        {/* Conversations List */}
        <div className={`w-full md:w-80 ${selectedUser ? 'hidden md:block' : ''} border-r ${colors.border} flex flex-col`}>
          <div className={`p-4 border-b ${colors.border}`}>
            <h2 className={`text-lg font-bold ${colors.text} mb-3`}>Messages</h2>
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${colors.textSecondary}`} size={16} />
              <input
                type="text"
                placeholder="Search users..."
                value={search}
                onChange={e => handleSearch(e.target.value)}
                className={`w-full pl-9 pr-4 py-2 rounded-lg ${colors.bgSecondary} ${colors.text} ${colors.border} border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
            {searchResults.length > 0 && (
              <div className={`mt-2 ${colors.bgSecondary} rounded-lg border ${colors.border} max-h-40 overflow-y-auto`}>
                {searchResults.map(u => (
                  <button
                    key={u.id}
                    onClick={() => startConversation(u)}
                    className={`w-full flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-left`}
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                      {u.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className={`text-sm font-medium ${colors.text}`}>{u.full_name}</p>
                      <p className={`text-xs ${colors.textSecondary}`}>@{u.username}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex gap-3 animate-pulse">
                    <div className="w-12 h-12 rounded-full bg-gray-300 dark:bg-gray-700" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-2/3" />
                      <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : conversations.length === 0 ? (
              <div className="p-8 text-center">
                <MessageCircle className={`mx-auto ${colors.textSecondary} mb-2`} size={32} />
                <p className={`text-sm ${colors.textSecondary}`}>No conversations yet</p>
                <p className={`text-xs ${colors.textSecondary}`}>Search for users to start chatting</p>
              </div>
            ) : (
              conversations.map(conv => (
                <button
                  key={conv.user.id}
                  onClick={() => setSelectedUser(conv.user)}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition text-left ${
                    selectedUser?.id === conv.user.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                >
                  {conv.user.profile_picture ? (
                    <img src={conv.user.profile_picture.startsWith('http') ? conv.user.profile_picture : `${API_URL}${conv.user.profile_picture}`} alt="" className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {conv.user.full_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className={`font-semibold text-sm ${colors.text} truncate`}>{conv.user.full_name}</p>
                      <span className={`text-xs ${colors.textSecondary}`}>{timeAgo(conv.last_message_time)}</span>
                    </div>
                    <p className={`text-sm ${colors.textSecondary} truncate`}>{conv.last_message}</p>
                  </div>
                  {conv.unread_count > 0 && (
                    <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {conv.unread_count}
                    </span>
                  )}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${!selectedUser ? 'hidden md:flex' : ''}`}>
          {selectedUser ? (
            <>
              <div className={`p-4 border-b ${colors.border} flex items-center gap-3`}>
                <button onClick={() => setSelectedUser(null)} className="md:hidden p-1">
                  <ArrowLeft size={20} className={colors.text} />
                </button>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                  {selectedUser.full_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className={`font-semibold ${colors.text}`}>{selectedUser.full_name}</p>
                  <p className={`text-xs ${colors.textSecondary}`}>@{selectedUser.username}</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender.id === user?.id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-4 py-2 rounded-2xl ${
                      msg.sender.id === user?.id
                        ? 'bg-blue-600 text-white rounded-br-md'
                        : `${colors.bgSecondary} ${colors.text} rounded-bl-md`
                    }`}>
                      <p className="text-sm">{msg.content}</p>
                      <p className={`text-xs mt-1 ${msg.sender.id === user?.id ? 'text-blue-200' : colors.textSecondary}`}>
                        {timeAgo(msg.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSend} className={`p-4 border-t ${colors.border} flex gap-2`}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className={`flex-1 px-4 py-2.5 rounded-full ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                <button type="submit" className="p-2.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition">
                  <Send size={18} />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className={`mx-auto ${colors.textSecondary} mb-4`} size={48} />
                <h3 className={`text-lg font-semibold ${colors.text}`}>Select a conversation</h3>
                <p className={`text-sm ${colors.textSecondary}`}>Choose from your existing conversations or start a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
