import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import api from '../lib/api';
import type { Group } from '../types';
import { Plus, Users, Search, Lock, Globe } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Groups() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '', is_private: false });
  const [filter, setFilter] = useState<'all' | 'my'>('all');

  useEffect(() => {
    loadGroups();
  }, [filter, search]);

  const loadGroups = async () => {
    setLoading(true);
    try {
      const params: Record<string, string | boolean> = {};
      if (search) params.search = search;
      if (filter === 'my') params.my_groups = true;
      const res = await api.get('/api/groups/', { params });
      setGroups(res.data);
    } catch (err) { /* ignore */ }
    setLoading(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/groups/', newGroup);
      navigate(`/groups/${res.data.id}`);
    } catch (err) { /* ignore */ }
  };

  const handleJoin = async (groupId: number) => {
    try {
      const res = await api.post(`/api/groups/${groupId}/join`);
      setGroups(prev => prev.map(g => g.id === groupId ? { ...g, is_member: res.data.is_member, members_count: g.members_count + (res.data.is_member ? 1 : -1) } : g));
    } catch (err) { /* ignore */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className={`text-2xl font-bold ${colors.text}`}>Groups</h1>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
        >
          <Plus size={16} /> Create Group
        </button>
      </div>

      {/* Create Group Form */}
      {showCreate && (
        <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-6`}>
          <h3 className={`text-lg font-semibold ${colors.text} mb-4`}>Create New Group</h3>
          <form onSubmit={handleCreate} className="space-y-3">
            <input
              type="text"
              placeholder="Group Name"
              value={newGroup.name}
              onChange={e => setNewGroup({ ...newGroup, name: e.target.value })}
              className={`w-full px-4 py-2.5 rounded-xl ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
              required
            />
            <textarea
              placeholder="Description (optional)"
              value={newGroup.description}
              onChange={e => setNewGroup({ ...newGroup, description: e.target.value })}
              className={`w-full px-4 py-2.5 rounded-xl ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
              rows={3}
            />
            <label className={`flex items-center gap-2 ${colors.text}`}>
              <input
                type="checkbox"
                checked={newGroup.is_private}
                onChange={e => setNewGroup({ ...newGroup, is_private: e.target.checked })}
                className="rounded"
              />
              <Lock size={16} /> Private Group
            </label>
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setShowCreate(false)} className={`px-4 py-2 rounded-xl border ${colors.border} ${colors.text} text-sm`}>
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700">
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${colors.textSecondary}`} size={18} />
          <input
            type="text"
            placeholder="Search groups..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl ${colors.bgCard} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
          />
        </div>
        <div className="flex gap-1">
          {(['all', 'my'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                filter === f ? 'bg-blue-600 text-white' : `${colors.bgCard} ${colors.text} border ${colors.border}`
              }`}
            >
              {f === 'all' ? 'All' : 'My Groups'}
            </button>
          ))}
        </div>
      </div>

      {/* Groups Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4 animate-pulse`}>
              <div className="h-32 bg-gray-300 dark:bg-gray-700 rounded-xl" />
              <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-2/3 mt-3" />
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2 mt-2" />
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-12 text-center`}>
          <Users className={`mx-auto ${colors.textSecondary} mb-4`} size={48} />
          <h3 className={`text-xl font-semibold ${colors.text} mb-2`}>No groups found</h3>
          <p className={colors.textSecondary}>Create one to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map(group => (
            <div key={group.id} className={`${colors.bgCard} rounded-2xl border ${colors.border} overflow-hidden hover:shadow-md transition`}>
              <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600 relative">
                {group.cover_image && (
                  <img src={`${API_URL}${group.cover_image}`} alt="" className="w-full h-full object-cover" />
                )}
                <div className="absolute top-2 right-2">
                  {group.is_private ? (
                    <span className="flex items-center gap-1 px-2 py-1 bg-black/50 text-white rounded-full text-xs"><Lock size={12} /> Private</span>
                  ) : (
                    <span className="flex items-center gap-1 px-2 py-1 bg-black/50 text-white rounded-full text-xs"><Globe size={12} /> Public</span>
                  )}
                </div>
              </div>
              <div className="p-4">
                <Link to={`/groups/${group.id}`} className={`text-lg font-semibold ${colors.text} hover:underline`}>
                  {group.name}
                </Link>
                <p className={`text-sm ${colors.textSecondary} mt-1 line-clamp-2`}>{group.description || 'No description'}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className={`text-sm ${colors.textSecondary} flex items-center gap-1`}>
                    <Users size={14} /> {group.members_count} members
                  </span>
                  <button
                    onClick={() => handleJoin(group.id)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                      group.is_member
                        ? `border ${colors.border} ${colors.text} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20`
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {group.is_member ? 'Leave' : 'Join'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
