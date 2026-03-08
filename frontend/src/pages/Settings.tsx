import { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import api from '../lib/api';
import type { UserSettings } from '../types';
import { Settings as SettingsIcon, Sun, Moon, Palette, Bell, Lock, Layout, Globe, Save } from 'lucide-react';

export default function Settings() {
  const { theme, setTheme, colors } = useTheme();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const res = await api.get('/api/settings/');
      setSettings(res.data);
    } catch (err) { /* ignore */ }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await api.put('/api/settings/', settings);
      // Update theme preference on user
      await api.put('/api/users/me', { theme_preference: theme });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) { /* ignore */ }
    setSaving(false);
  };

  const themeOptions = [
    { value: 'light' as const, label: 'Light', icon: Sun, desc: 'Clean and bright' },
    { value: 'dark' as const, label: 'Dark', icon: Moon, desc: 'Easy on the eyes' },
    { value: 'smart' as const, label: 'Smart', icon: Palette, desc: 'Matches KNP brand' },
  ];

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className={`h-16 ${colors.bgCard} rounded-2xl`} />
        <div className={`h-64 ${colors.bgCard} rounded-2xl`} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className={`text-2xl font-bold ${colors.text} flex items-center gap-2`}>
          <SettingsIcon size={24} /> Settings
        </h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
            saved ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
          } disabled:opacity-50`}
        >
          <Save size={16} /> {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Theme Settings */}
      <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-6`}>
        <h2 className={`text-lg font-semibold ${colors.text} mb-4 flex items-center gap-2`}>
          <Palette size={20} /> Theme
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {themeOptions.map(opt => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  theme === opt.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : `${colors.border} border hover:border-blue-300`
                }`}
              >
                <Icon size={24} className={theme === opt.value ? 'text-blue-600' : colors.textSecondary} />
                <p className={`font-semibold mt-2 ${colors.text}`}>{opt.label}</p>
                <p className={`text-sm ${colors.textSecondary}`}>{opt.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification Settings */}
      <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-6`}>
        <h2 className={`text-lg font-semibold ${colors.text} mb-4 flex items-center gap-2`}>
          <Bell size={20} /> Notifications
        </h2>
        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <p className={`font-medium ${colors.text}`}>Email Notifications</p>
              <p className={`text-sm ${colors.textSecondary}`}>Receive notifications via email</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.email_notifications ?? true}
              onChange={e => setSettings(prev => prev ? { ...prev, email_notifications: e.target.checked } : null)}
              className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
            />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className={`font-medium ${colors.text}`}>Push Notifications</p>
              <p className={`text-sm ${colors.textSecondary}`}>Get browser push notifications</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.push_notifications ?? true}
              onChange={e => setSettings(prev => prev ? { ...prev, push_notifications: e.target.checked } : null)}
              className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
            />
          </label>
        </div>
      </div>

      {/* Privacy Settings */}
      <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-6`}>
        <h2 className={`text-lg font-semibold ${colors.text} mb-4 flex items-center gap-2`}>
          <Lock size={20} /> Privacy
        </h2>
        <div className="space-y-4">
          <label className="flex items-center justify-between">
            <div>
              <p className={`font-medium ${colors.text}`}>Private Profile</p>
              <p className={`text-sm ${colors.textSecondary}`}>Only followers can see your posts</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.private_profile ?? false}
              onChange={e => setSettings(prev => prev ? { ...prev, private_profile: e.target.checked } : null)}
              className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
            />
          </label>
          <label className="flex items-center justify-between">
            <div>
              <p className={`font-medium ${colors.text}`}>Show Online Status</p>
              <p className={`text-sm ${colors.textSecondary}`}>Let others see when you're online</p>
            </div>
            <input
              type="checkbox"
              checked={settings?.show_online_status ?? true}
              onChange={e => setSettings(prev => prev ? { ...prev, show_online_status: e.target.checked } : null)}
              className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500"
            />
          </label>
        </div>
      </div>

      {/* Dashboard Customization */}
      <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-6`}>
        <h2 className={`text-lg font-semibold ${colors.text} mb-4 flex items-center gap-2`}>
          <Layout size={20} /> Dashboard Customization
        </h2>
        <p className={`text-sm ${colors.textSecondary} mb-3`}>Choose which widgets to show on your dashboard</p>
        <div className="grid grid-cols-2 gap-3">
          {['Trending Posts', 'Suggested Users', 'Active Groups', 'Recent Notifications', 'Quick Actions', 'Department News'].map(widget => {
            const isActive = settings?.dashboard_widgets?.includes(widget) ?? true;
            return (
              <label key={widget} className={`flex items-center gap-2 p-3 rounded-xl border ${isActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : `${colors.border}`} cursor-pointer transition`}>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={e => {
                    if (!settings) return;
                    const current = settings.dashboard_widgets || ['Trending Posts', 'Suggested Users', 'Active Groups', 'Recent Notifications', 'Quick Actions', 'Department News'];
                    const updated = e.target.checked
                      ? [...current, widget]
                      : current.filter(w => w !== widget);
                    setSettings({ ...settings, dashboard_widgets: updated });
                  }}
                  className="rounded text-blue-600"
                />
                <span className={`text-sm font-medium ${colors.text}`}>{widget}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Language */}
      <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-6`}>
        <h2 className={`text-lg font-semibold ${colors.text} mb-4 flex items-center gap-2`}>
          <Globe size={20} /> Language
        </h2>
        <select
          value={settings?.language || 'en'}
          onChange={e => setSettings(prev => prev ? { ...prev, language: e.target.value } : null)}
          className={`w-full px-4 py-2.5 rounded-xl ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
        >
          <option value="en">English</option>
          <option value="sw">Swahili</option>
        </select>
      </div>
    </div>
  );
}
