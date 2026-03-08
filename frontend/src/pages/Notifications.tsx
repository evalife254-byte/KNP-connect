import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import api from '../lib/api';
import type { Notification } from '../types';
import { Bell, Heart, MessageCircle, UserPlus, Shield, CheckCheck, Trash2 } from 'lucide-react';

function timeAgo(dateStr: string) {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

const typeIcons: Record<string, typeof Bell> = {
  like: Heart,
  comment: MessageCircle,
  follow: UserPlus,
  admin_announcement: Shield,
  system: Bell,
  department_post: Shield,
  group_invite: UserPlus,
  post_tag: Bell,
};

export default function Notifications() {
  const { colors } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/notifications/');
      setNotifications(res.data);
    } catch (err) { /* ignore */ }
    setLoading(false);
  };

  const markAsRead = async (id: number) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) { /* ignore */ }
  };

  const markAllRead = async () => {
    try {
      await api.put('/api/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) { /* ignore */ }
  };

  const deleteNotif = async (id: number) => {
    try {
      await api.delete(`/api/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) { /* ignore */ }
  };

  const handleClick = (notif: Notification) => {
    markAsRead(notif.id);
    if (notif.link) navigate(notif.link);
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${colors.text}`}>Notifications</h1>
          {unreadCount > 0 && <p className={`text-sm ${colors.textSecondary}`}>{unreadCount} unread</p>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition">
            <CheckCheck size={16} /> Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className={`${colors.bgCard} rounded-xl border ${colors.border} p-4 animate-pulse`}>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-700" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-2/3" />
                  <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-12 text-center`}>
          <Bell className={`mx-auto ${colors.textSecondary} mb-4`} size={48} />
          <h3 className={`text-xl font-semibold ${colors.text} mb-2`}>No notifications</h3>
          <p className={colors.textSecondary}>You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(notif => {
            const Icon = typeIcons[notif.notification_type] || Bell;
            return (
              <div
                key={notif.id}
                onClick={() => handleClick(notif)}
                className={`${colors.bgCard} rounded-xl border ${colors.border} p-4 cursor-pointer hover:shadow-md transition ${
                  !notif.is_read ? 'border-l-4 border-l-blue-500' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    notif.notification_type === 'like' ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' :
                    notif.notification_type === 'comment' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' :
                    'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm ${colors.text}`}>{notif.title}</p>
                    <p className={`text-sm ${colors.textSecondary} line-clamp-2`}>{notif.message}</p>
                    <p className={`text-xs ${colors.textSecondary} mt-1`}>{timeAgo(notif.created_at)}</p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); deleteNotif(notif.id); }}
                    className={`p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 ${colors.textSecondary} hover:text-red-500`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
