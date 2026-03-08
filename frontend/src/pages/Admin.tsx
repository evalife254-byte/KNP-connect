import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../lib/api';
import type { AdminStats, User, Post, Department } from '../types';
import {
  Users, FileText, Shield, Building, BarChart3, TrendingUp,
  Search, Trash2, UserPlus, UserMinus, Pin, Plus, Check,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

type Tab = 'overview' | 'users' | 'posts' | 'departments';

export default function Admin() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showCreateDept, setShowCreateDept] = useState(false);
  const [newDept, setNewDept] = useState({ name: '', description: '' });

  const isHeadAdmin = user?.role === 'head_admin';

  useEffect(() => {
    loadData();
  }, [tab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (tab === 'overview') {
        const res = await api.get('/api/admin/stats');
        setStats(res.data);
      } else if (tab === 'users') {
        const params: Record<string, string> = {};
        if (searchQuery) params.search = searchQuery;
        if (roleFilter) params.role = roleFilter;
        const res = await api.get('/api/admin/users', { params });
        setUsers(res.data);
      } else if (tab === 'posts') {
        const res = await api.get('/api/admin/posts');
        setPosts(res.data);
      } else if (tab === 'departments') {
        const res = await api.get('/api/admin/departments');
        setDepartments(res.data);
      }
    } catch (err) { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => {
    if (tab === 'users') {
      const timeout = setTimeout(loadData, 300);
      return () => clearTimeout(timeout);
    }
  }, [searchQuery, roleFilter]);

  const handleDeactivateUser = async (userId: number) => {
    try {
      await api.delete(`/api/admin/users/${userId}`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, is_active: false } : u));
    } catch (err) { /* ignore */ }
  };

  const handlePromoteAdmin = async (userId: number) => {
    try {
      await api.post(`/api/admin/admins/${userId}`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: 'admin' } : u));
    } catch (err) { /* ignore */ }
  };

  const handleDemoteAdmin = async (userId: number) => {
    try {
      await api.delete(`/api/admin/admins/${userId}`);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: 'user' } : u));
    } catch (err) { /* ignore */ }
  };

  const handleDeletePost = async (postId: number) => {
    try {
      await api.delete(`/api/admin/posts/${postId}`);
      setPosts(prev => prev.filter(p => p.id !== postId));
    } catch (err) { /* ignore */ }
  };

  const handlePinPost = async (postId: number) => {
    try {
      const res = await api.put(`/api/admin/posts/${postId}/pin`);
      setPosts(prev => prev.map(p => p.id === postId ? { ...p, is_pinned: res.data.is_pinned } : p));
    } catch (err) { /* ignore */ }
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/api/admin/departments', newDept);
      setDepartments(prev => [...prev, res.data]);
      setNewDept({ name: '', description: '' });
      setShowCreateDept(false);
    } catch (err) { /* ignore */ }
  };

  const handleDeleteDept = async (deptId: number) => {
    try {
      await api.delete(`/api/admin/departments/${deptId}`);
      setDepartments(prev => prev.filter(d => d.id !== deptId));
    } catch (err) { /* ignore */ }
  };

  const COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#EF4444'];

  const tabs = [
    { key: 'overview' as Tab, label: 'Overview', icon: BarChart3 },
    { key: 'users' as Tab, label: 'Users', icon: Users },
    { key: 'posts' as Tab, label: 'Posts', icon: FileText },
    { key: 'departments' as Tab, label: 'Departments', icon: Building },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="text-blue-600" size={28} />
        <div>
          <h1 className={`text-2xl font-bold ${colors.text}`}>Admin Dashboard</h1>
          <p className={`text-sm ${colors.textSecondary}`}>
            {isHeadAdmin ? 'Head Administrator' : 'Administrator'} Panel
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className={`flex gap-1 ${colors.bgCard} rounded-xl p-1 border ${colors.border}`}>
        {tabs.map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                tab === t.key ? 'bg-blue-600 text-white shadow' : `${colors.text} hover:bg-gray-100 dark:hover:bg-gray-800`
              }`}
            >
              <Icon size={16} /> <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4 animate-pulse`}>
                  <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-1/2 mb-2" />
                  <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : stats && (
            <>
              {/* Stat Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Users', value: stats.total_users, icon: Users, color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
                  { label: 'Total Posts', value: stats.total_posts, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
                  { label: 'Groups', value: stats.total_groups, icon: Users, color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
                  { label: 'Departments', value: stats.total_departments, icon: Building, color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30' },
                ].map((stat, i) => {
                  const Icon = stat.icon;
                  return (
                    <div key={i} className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4`}>
                      <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
                        <Icon size={20} className={stat.color} />
                      </div>
                      <p className={`text-2xl font-bold ${colors.text}`}>{stat.value}</p>
                      <p className={`text-sm ${colors.textSecondary}`}>{stat.label}</p>
                    </div>
                  );
                })}
              </div>

              {/* Today's Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4`}>
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp size={16} className="text-green-500" />
                    <span className={`text-sm ${colors.textSecondary}`}>New Users Today</span>
                  </div>
                  <p className={`text-3xl font-bold ${colors.text}`}>{stats.new_users_today}</p>
                </div>
                <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4`}>
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp size={16} className="text-blue-500" />
                    <span className={`text-sm ${colors.textSecondary}`}>New Posts Today</span>
                  </div>
                  <p className={`text-3xl font-bold ${colors.text}`}>{stats.new_posts_today}</p>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4`}>
                  <h3 className={`text-lg font-semibold ${colors.text} mb-4`}>Registration Trend (30 days)</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={stats.registration_trend}>
                      <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={v => v.slice(5)} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4`}>
                  <h3 className={`text-lg font-semibold ${colors.text} mb-4`}>Posts by Type</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={Object.entries(stats.posts_by_type).map(([name, value]) => ({ name, value }))}
                        cx="50%" cy="50%" outerRadius={80}
                        dataKey="value" label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
                      >
                        {Object.keys(stats.posts_by_type).map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Users by Role */}
              <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4`}>
                <h3 className={`text-lg font-semibold ${colors.text} mb-4`}>Users by Role</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Object.entries(stats.users_by_role).map(([role, count]) => (
                    <div key={role} className={`p-3 rounded-xl ${colors.bgSecondary} border ${colors.border}`}>
                      <p className={`text-lg font-bold ${colors.text}`}>{count}</p>
                      <p className={`text-xs ${colors.textSecondary} capitalize`}>{role.replace('_', ' ')}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${colors.textSecondary}`} size={18} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl ${colors.bgCard} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
            <select
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
              className={`px-4 py-2 rounded-xl ${colors.bgCard} ${colors.text} ${colors.border} border focus:outline-none`}
            >
              <option value="">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="head_admin">Head Admin</option>
              <option value="department_head">Dept Head</option>
            </select>
          </div>

          {loading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className={`${colors.bgCard} rounded-xl border ${colors.border} p-4 h-16 animate-pulse`} />)}</div>
          ) : (
            <div className={`${colors.bgCard} rounded-2xl border ${colors.border} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className={`border-b ${colors.border}`}>
                      <th className={`text-left p-4 text-sm font-semibold ${colors.textSecondary}`}>User</th>
                      <th className={`text-left p-4 text-sm font-semibold ${colors.textSecondary}`}>Role</th>
                      <th className={`text-left p-4 text-sm font-semibold ${colors.textSecondary}`}>Status</th>
                      <th className={`text-right p-4 text-sm font-semibold ${colors.textSecondary}`}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className={`border-b ${colors.border} hover:bg-gray-50 dark:hover:bg-gray-800/50`}>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                              {u.full_name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className={`font-semibold text-sm ${colors.text}`}>{u.full_name}</p>
                              <p className={`text-xs ${colors.textSecondary}`}>{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                            u.role === 'head_admin' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' :
                            u.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300' :
                            u.role === 'department_head' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                            `${colors.bgSecondary} ${colors.textSecondary}`
                          }`}>
                            {u.role.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs px-2 py-1 rounded-full ${u.is_active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'}`}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {isHeadAdmin && u.role === 'user' && (
                              <button onClick={() => handlePromoteAdmin(u.id)} className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20" title="Promote to Admin">
                                <UserPlus size={14} />
                              </button>
                            )}
                            {isHeadAdmin && u.role === 'admin' && (
                              <button onClick={() => handleDemoteAdmin(u.id)} className="p-1.5 rounded-lg text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20" title="Demote">
                                <UserMinus size={14} />
                              </button>
                            )}
                            {u.role !== 'head_admin' && u.is_active && (
                              <button onClick={() => handleDeactivateUser(u.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" title="Deactivate">
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Posts Tab */}
      {tab === 'posts' && (
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className={`${colors.bgCard} rounded-xl border ${colors.border} p-4 h-20 animate-pulse`} />)}</div>
          ) : posts.length === 0 ? (
            <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-8 text-center`}>
              <p className={colors.textSecondary}>No posts yet</p>
            </div>
          ) : (
            <div className={`${colors.bgCard} rounded-2xl border ${colors.border} divide-y ${colors.border}`}>
              {posts.map(post => (
                <div key={post.id} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className={`font-semibold text-sm ${colors.text}`}>
                          {post.post_type === 'anonymous' ? 'Anonymous' : post.author?.full_name}
                        </p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          post.post_type === 'official' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30' :
                          post.post_type === 'anonymous' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800' :
                          `${colors.bgSecondary} ${colors.textSecondary}`
                        }`}>
                          {post.post_type}
                        </span>
                        {post.is_pinned && <Pin size={12} className="text-blue-500" />}
                      </div>
                      <p className={`text-sm ${colors.text} line-clamp-2`}>{post.content}</p>
                      <p className={`text-xs ${colors.textSecondary} mt-1`}>
                        {post.likes_count} likes · {post.comments_count} comments · {post.share_count} shares
                      </p>
                    </div>
                    <div className="flex gap-1 ml-2">
                      <button onClick={() => handlePinPost(post.id)} className={`p-1.5 rounded-lg ${post.is_pinned ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20' : `${colors.textSecondary} hover:bg-gray-100 dark:hover:bg-gray-800`}`} title="Pin/Unpin">
                        <Pin size={14} />
                      </button>
                      <button onClick={() => handleDeletePost(post.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Departments Tab */}
      {tab === 'departments' && (
        <div className="space-y-4">
          {isHeadAdmin && (
            <button
              onClick={() => setShowCreateDept(!showCreateDept)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition"
            >
              <Plus size={16} /> Create Department
            </button>
          )}

          {showCreateDept && (
            <form onSubmit={handleCreateDept} className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4 space-y-3`}>
              <input
                type="text"
                placeholder="Department Name"
                value={newDept.name}
                onChange={e => setNewDept({ ...newDept, name: e.target.value })}
                className={`w-full px-4 py-2 rounded-xl ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
                required
              />
              <textarea
                placeholder="Description"
                value={newDept.description}
                onChange={e => setNewDept({ ...newDept, description: e.target.value })}
                className={`w-full px-4 py-2 rounded-xl ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
                rows={2}
              />
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setShowCreateDept(false)} className={`px-4 py-2 rounded-xl border ${colors.border} ${colors.text} text-sm`}>Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm hover:bg-blue-700">Create</button>
              </div>
            </form>
          )}

          {loading ? (
            <div className="space-y-2">{[1, 2, 3].map(i => <div key={i} className={`${colors.bgCard} rounded-xl border ${colors.border} p-4 h-20 animate-pulse`} />)}</div>
          ) : departments.length === 0 ? (
            <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-8 text-center`}>
              <Building className={`mx-auto ${colors.textSecondary} mb-2`} size={32} />
              <p className={colors.textSecondary}>No departments yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {departments.map(dept => (
                <div key={dept.id} className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className={`text-lg font-semibold ${colors.text}`}>{dept.name}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${dept.is_approved ? 'bg-green-100 text-green-700 dark:bg-green-900/30' : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30'}`}>
                          {dept.is_approved ? 'Approved' : 'Pending'}
                        </span>
                      </div>
                      <p className={`text-sm ${colors.textSecondary} mt-1`}>{dept.description || 'No description'}</p>
                      <p className={`text-sm ${colors.textSecondary} mt-2`}>
                        Head: {dept.head ? dept.head.full_name : 'Not assigned'} · {dept.posts_count} posts
                      </p>
                    </div>
                    {isHeadAdmin && (
                      <div className="flex gap-1">
                        {!dept.is_approved && (
                          <button onClick={async () => { await api.put(`/api/admin/departments/${dept.id}/approve`); loadData(); }} className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20" title="Approve">
                            <Check size={14} />
                          </button>
                        )}
                        <button onClick={() => handleDeleteDept(dept.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
