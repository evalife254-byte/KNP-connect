import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import PostCard from '../components/PostCard';
import CreatePost from '../components/CreatePost';
import api from '../lib/api';
import type { Group, GroupMember, Post, GroupMessage } from '../types';
import { Users, Send, MessageCircle, FileText } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function GroupDetail() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const { colors } = useTheme();
  const [group, setGroup] = useState<Group | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [tab, setTab] = useState<'posts' | 'chat' | 'members'>('posts');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGroup();
  }, [groupId]);

  const loadGroup = async () => {
    setLoading(true);
    try {
      const [groupRes, membersRes, postsRes] = await Promise.all([
        api.get(`/api/groups/${groupId}`),
        api.get(`/api/groups/${groupId}/members`),
        api.get(`/api/groups/${groupId}/posts`),
      ]);
      setGroup(groupRes.data);
      setMembers(membersRes.data);
      setPosts(postsRes.data);
    } catch (err) { /* ignore */ }
    setLoading(false);
  };

  const loadMessages = async () => {
    try {
      const res = await api.get(`/api/groups/${groupId}/messages`);
      setMessages(res.data);
    } catch (err) { /* ignore */ }
  };

  useEffect(() => {
    if (tab === 'chat' && group?.is_member) {
      loadMessages();
      const interval = setInterval(loadMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [tab, groupId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      const res = await api.post(`/api/groups/${groupId}/messages`, { content: newMessage });
      setMessages(prev => [...prev, res.data]);
      setNewMessage('');
    } catch (err) { /* ignore */ }
  };

  const handleJoin = async () => {
    try {
      const res = await api.post(`/api/groups/${groupId}/join`);
      setGroup(prev => prev ? { ...prev, is_member: res.data.is_member } : null);
    } catch (err) { /* ignore */ }
  };

  const handlePostCreated = (post: Post) => {
    setPosts(prev => [post, ...prev]);
  };

  if (loading) return <div className="animate-pulse space-y-4"><div className={`h-48 ${colors.bgCard} rounded-2xl`} /></div>;
  if (!group) return <div className={`text-center py-12 ${colors.text}`}>Group not found</div>;

  return (
    <div className="space-y-6">
      {/* Group Header */}
      <div className={`${colors.bgCard} rounded-2xl border ${colors.border} overflow-hidden`}>
        <div className="h-40 bg-gradient-to-r from-blue-600 to-purple-600 relative">
          {group.cover_image && <img src={`${API_URL}${group.cover_image}`} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className={`text-2xl font-bold ${colors.text}`}>{group.name}</h1>
              <p className={`${colors.textSecondary} mt-1`}>{group.description || 'No description'}</p>
              <p className={`text-sm ${colors.textSecondary} mt-2 flex items-center gap-1`}>
                <Users size={14} /> {group.members_count} members
              </p>
            </div>
            <button
              onClick={handleJoin}
              className={`px-6 py-2 rounded-xl font-medium transition ${
                group.is_member ? `border ${colors.border} ${colors.text}` : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {group.is_member ? 'Leave Group' : 'Join Group'}
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className={`flex gap-1 ${colors.bgCard} rounded-xl p-1 border ${colors.border}`}>
        {[
          { key: 'posts', label: 'Posts', icon: FileText },
          { key: 'chat', label: 'Chat', icon: MessageCircle },
          { key: 'members', label: 'Members', icon: Users },
        ].map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as typeof tab)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition ${
                tab === t.key ? 'bg-blue-600 text-white shadow' : `${colors.text} hover:bg-gray-100 dark:hover:bg-gray-800`
              }`}
            >
              <Icon size={16} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Posts Tab */}
      {tab === 'posts' && (
        <div className="space-y-4">
          {group.is_member && <CreatePost onPostCreated={handlePostCreated} groupId={Number(groupId)} />}
          {posts.length === 0 ? (
            <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-8 text-center`}>
              <p className={colors.textSecondary}>No posts in this group yet</p>
            </div>
          ) : (
            posts.map(post => <PostCard key={post.id} post={post} onDelete={id => setPosts(prev => prev.filter(p => p.id !== id))} />)
          )}
        </div>
      )}

      {/* Chat Tab */}
      {tab === 'chat' && (
        <div className={`${colors.bgCard} rounded-2xl border ${colors.border} overflow-hidden`}>
          {!group.is_member ? (
            <div className="p-8 text-center">
              <p className={colors.textSecondary}>Join the group to chat</p>
            </div>
          ) : (
            <>
              <div className="h-96 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <p className={`text-center ${colors.textSecondary} py-8`}>No messages yet. Start the conversation!</p>
                ) : (
                  messages.map(msg => (
                    <div key={msg.id} className={`flex gap-2 ${msg.sender.id === user?.id ? 'flex-row-reverse' : ''}`}>
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">
                        {msg.sender.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div className={`max-w-xs px-3 py-2 rounded-2xl ${msg.sender.id === user?.id ? 'bg-blue-600 text-white' : `${colors.bgSecondary} ${colors.text}`}`}>
                        <p className={`text-xs font-semibold ${msg.sender.id === user?.id ? 'text-blue-200' : colors.textSecondary}`}>{msg.sender.full_name}</p>
                        <p className="text-sm">{msg.content}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleSendMessage} className={`p-3 border-t ${colors.border} flex gap-2`}>
                <input
                  type="text"
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className={`flex-1 px-4 py-2 rounded-full ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
                <button type="submit" className="p-2.5 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition">
                  <Send size={18} />
                </button>
              </form>
            </>
          )}
        </div>
      )}

      {/* Members Tab */}
      {tab === 'members' && (
        <div className={`${colors.bgCard} rounded-2xl border ${colors.border} divide-y ${colors.border}`}>
          {members.map(m => (
            <div key={m.id} className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                {m.user.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <p className={`font-semibold ${colors.text}`}>{m.user.full_name}</p>
                <p className={`text-sm ${colors.textSecondary}`}>@{m.user.username}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${m.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' : `${colors.bgSecondary} ${colors.textSecondary}`}`}>
                {m.role}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
