import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import {
  Home, Users, Bell, Settings, LogOut, Menu, X, Shield,
  MessageCircle, User, Search, Sun, Moon, Palette,
} from 'lucide-react';
import api from '../lib/api';
import { useEffect } from 'react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, setTheme, colors } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    api.get('/api/notifications/unread-count').then(res => {
      setUnreadCount(res.data.count);
    }).catch(() => {});
    const interval = setInterval(() => {
      api.get('/api/notifications/unread-count').then(res => {
        setUnreadCount(res.data.count);
      }).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { path: '/', icon: Home, label: 'Feed' },
    { path: '/messages', icon: MessageCircle, label: 'Messages' },
    { path: '/groups', icon: Users, label: 'Groups' },
    { path: '/notifications', icon: Bell, label: 'Notifications', badge: unreadCount },
    { path: `/profile/${user?.id}`, icon: User, label: 'Profile' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  if (user?.role === 'admin' || user?.role === 'head_admin') {
    navItems.splice(5, 0, { path: '/admin', icon: Shield, label: 'Admin', badge: 0 });
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  const themeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Palette;
  const nextTheme = theme === 'light' ? 'dark' : theme === 'dark' ? 'smart' : 'light';

  return (
    <div className={`min-h-screen ${colors.bg}`}>
      {/* Top Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 ${colors.navBg} border-b ${colors.border} shadow-sm`}>
        <div className="flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo.png" alt="KNP Connect" className="h-10 w-10 object-contain" />
              <span className={`text-xl font-bold hidden sm:block ${colors.text}`}>
                KNP <span className="text-blue-600">Connect</span>
              </span>
            </Link>
          </div>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 ${colors.textSecondary}`} size={18} />
              <input
                type="text"
                placeholder="Search KNP Connect..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 rounded-full ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(nextTheme)}
              className={`p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 ${colors.textSecondary}`}
              title={`Switch to ${nextTheme} theme`}
            >
              {(() => { const Icon = themeIcon; return <Icon size={20} />; })()}
            </button>
            <Link to="/notifications" className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
              <Bell size={20} className={colors.textSecondary} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            <Link to={`/profile/${user?.id}`} className="flex items-center gap-2">
              {user?.profile_picture ? (
                <img
                  src={user.profile_picture.startsWith('http') ? user.profile_picture : `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${user.profile_picture}`}
                  alt={user.full_name}
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">
                  {user?.full_name?.charAt(0)?.toUpperCase()}
                </div>
              )}
            </Link>
          </div>
        </div>
      </nav>

      <div className="flex pt-16">
        {/* Sidebar */}
        <aside className={`fixed lg:sticky top-16 left-0 h-[calc(100vh-4rem)] w-64 ${colors.sidebar} border-r ${colors.border} overflow-y-auto transition-transform z-40 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <div className="p-4 space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive(item.path)
                      ? `${colors.primary} text-white shadow-lg`
                      : `${colors.sidebarText} hover:bg-gray-100 dark:hover:bg-gray-800`
                  }`}
                >
                  <Icon size={20} />
                  <span className="font-medium">{item.label}</span>
                  {'badge' in item && item.badge ? (
                    <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
            <button
              onClick={() => { logout(); navigate('/login'); }}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl w-full ${colors.sidebarText} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 transition-all`}
            >
              <LogOut size={20} />
              <span className="font-medium">Logout</span>
            </button>
          </div>

          {/* User card in sidebar */}
          <div className={`mx-4 mt-4 p-4 rounded-xl ${colors.bgCard} border ${colors.border}`}>
            <div className="flex items-center gap-3">
              {user?.profile_picture ? (
                <img
                  src={user.profile_picture.startsWith('http') ? user.profile_picture : `${import.meta.env.VITE_API_URL || 'http://localhost:8000'}${user.profile_picture}`}
                  alt={user.full_name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                  {user?.full_name?.charAt(0)?.toUpperCase()}
                </div>
              )}
              <div>
                <p className={`font-semibold text-sm ${colors.text}`}>{user?.full_name}</p>
                <p className={`text-xs ${colors.textSecondary}`}>@{user?.username}</p>
              </div>
            </div>
            <div className="flex justify-between mt-3 text-center">
              <div>
                <p className={`font-bold text-sm ${colors.text}`}>{user?.posts_count || 0}</p>
                <p className={`text-xs ${colors.textSecondary}`}>Posts</p>
              </div>
              <div>
                <p className={`font-bold text-sm ${colors.text}`}>{user?.followers_count || 0}</p>
                <p className={`text-xs ${colors.textSecondary}`}>Followers</p>
              </div>
              <div>
                <p className={`font-bold text-sm ${colors.text}`}>{user?.following_count || 0}</p>
                <p className={`text-xs ${colors.textSecondary}`}>Following</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-4rem)] lg:ml-0 p-4 md:p-6 max-w-4xl mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
