import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import PostCard from '../components/PostCard';
import api from '../lib/api';
import type { User, Post } from '../types';
import { Camera, Edit3, MapPin, BookOpen, Calendar, UserPlus, UserMinus, Mail, Phone } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Profile() {
  const { userId } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const { colors } = useTheme();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    full_name: '', bio: '', phone: '', department_name: '', course: '', year_of_study: '',
  });
  const profilePicRef = useRef<HTMLInputElement>(null);
  const coverPhotoRef = useRef<HTMLInputElement>(null);

  const isOwn = String(currentUser?.id) === String(userId);

  useEffect(() => {
    loadProfile();
    loadPosts();
  }, [userId]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/users/${userId}`);
      setProfile(res.data);
      setIsFollowing(res.data.is_following || false);
      setEditData({
        full_name: res.data.full_name,
        bio: res.data.bio || '',
        phone: res.data.phone || '',
        department_name: res.data.department_name || '',
        course: res.data.course || '',
        year_of_study: res.data.year_of_study || '',
      });
    } catch (err) {
      console.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async () => {
    try {
      const res = await api.get(`/api/posts/user/${userId}`);
      setPosts(res.data);
    } catch (err) { /* ignore */ }
  };

  const handleFollow = async () => {
    try {
      const res = await api.post(`/api/users/${userId}/follow`);
      setIsFollowing(res.data.is_following);
      setProfile(prev => prev ? {
        ...prev,
        followers_count: prev.followers_count + (res.data.is_following ? 1 : -1),
      } : null);
    } catch (err) { /* ignore */ }
  };

  const handleProfilePicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/api/users/me/profile-picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(prev => prev ? { ...prev, profile_picture: res.data.profile_picture } : null);
      updateUser(res.data);
    } catch (err) { /* ignore */ }
  };

  const handleCoverPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/api/users/me/cover-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(prev => prev ? { ...prev, cover_photo: res.data.cover_photo } : null);
      updateUser(res.data);
    } catch (err) { /* ignore */ }
  };

  const handleSaveProfile = async () => {
    try {
      const res = await api.put('/api/users/me', editData);
      setProfile(prev => prev ? { ...prev, ...res.data } : null);
      updateUser(res.data);
      setEditing(false);
    } catch (err) { /* ignore */ }
  };

  const handleDeletePost = (id: number) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className={`h-48 ${colors.bgCard} rounded-2xl`} />
        <div className={`${colors.bgCard} rounded-2xl p-6`}>
          <div className="w-24 h-24 rounded-full bg-gray-300 dark:bg-gray-700 -mt-16" />
          <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-1/3 mt-4" />
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2 mt-2" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return <div className={`text-center py-12 ${colors.text}`}>User not found</div>;
  }

  return (
    <div className="space-y-6">
      {/* Cover Photo */}
      <div className="relative h-48 md:h-64 rounded-2xl overflow-hidden">
        {profile.cover_photo ? (
          <img
            src={profile.cover_photo.startsWith('http') ? profile.cover_photo : `${API_URL}${profile.cover_photo}`}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600" />
        )}
        {isOwn && (
          <>
            <input ref={coverPhotoRef} type="file" accept="image/*" onChange={handleCoverPhotoUpload} className="hidden" />
            <button
              onClick={() => coverPhotoRef.current?.click()}
              className="absolute bottom-3 right-3 px-3 py-1.5 bg-black/50 text-white rounded-lg text-sm flex items-center gap-1 hover:bg-black/70 transition"
            >
              <Camera size={14} /> Change Cover
            </button>
          </>
        )}
      </div>

      {/* Profile Info */}
      <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-6 -mt-12 relative`}>
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          {/* Profile Picture */}
          <div className="relative -mt-20 md:-mt-24">
            {profile.profile_picture ? (
              <img
                src={profile.profile_picture.startsWith('http') ? profile.profile_picture : `${API_URL}${profile.profile_picture}`}
                alt={profile.full_name}
                className="w-28 h-28 md:w-32 md:h-32 rounded-full object-cover border-4 border-white dark:border-gray-900"
              />
            ) : (
              <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold border-4 border-white dark:border-gray-900">
                {profile.full_name.charAt(0).toUpperCase()}
              </div>
            )}
            {isOwn && (
              <>
                <input ref={profilePicRef} type="file" accept="image/*" onChange={handleProfilePicUpload} className="hidden" />
                <button
                  onClick={() => profilePicRef.current?.click()}
                  className="absolute bottom-1 right-1 p-2 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition"
                >
                  <Camera size={14} />
                </button>
              </>
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className={`text-2xl font-bold ${colors.text}`}>{profile.full_name}</h1>
                <p className={colors.textSecondary}>@{profile.username}</p>
                {profile.role !== 'user' && (
                  <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-bold rounded-full ${
                    profile.role === 'head_admin' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' :
                    profile.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' :
                    'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                  }`}>
                    {profile.role.replace('_', ' ').toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                {isOwn ? (
                  <button
                    onClick={() => setEditing(!editing)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${colors.border} ${colors.text} hover:bg-gray-100 dark:hover:bg-gray-800 transition text-sm font-medium`}
                  >
                    <Edit3 size={16} /> Edit Profile
                  </button>
                ) : (
                  <button
                    onClick={handleFollow}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
                      isFollowing
                        ? `border ${colors.border} ${colors.text} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20`
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isFollowing ? <><UserMinus size={16} /> Unfollow</> : <><UserPlus size={16} /> Follow</>}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className={`flex gap-6 mt-4 pt-4 border-t ${colors.border}`}>
          <div className="text-center">
            <p className={`text-xl font-bold ${colors.text}`}>{profile.posts_count}</p>
            <p className={`text-sm ${colors.textSecondary}`}>Posts</p>
          </div>
          <div className="text-center">
            <p className={`text-xl font-bold ${colors.text}`}>{profile.followers_count}</p>
            <p className={`text-sm ${colors.textSecondary}`}>Followers</p>
          </div>
          <div className="text-center">
            <p className={`text-xl font-bold ${colors.text}`}>{profile.following_count}</p>
            <p className={`text-sm ${colors.textSecondary}`}>Following</p>
          </div>
        </div>

        {/* Bio & Details */}
        {!editing && (
          <div className="mt-4 space-y-2">
            {profile.bio && <p className={`${colors.text}`}>{profile.bio}</p>}
            <div className={`flex flex-wrap gap-4 text-sm ${colors.textSecondary}`}>
              {profile.department_name && <span className="flex items-center gap-1"><MapPin size={14} />{profile.department_name}</span>}
              {profile.course && <span className="flex items-center gap-1"><BookOpen size={14} />{profile.course}</span>}
              {profile.year_of_study && <span className="flex items-center gap-1"><Calendar size={14} />Year {profile.year_of_study}</span>}
              {profile.phone && isOwn && <span className="flex items-center gap-1"><Phone size={14} />{profile.phone}</span>}
              {profile.email && isOwn && <span className="flex items-center gap-1"><Mail size={14} />{profile.email}</span>}
            </div>
          </div>
        )}

        {/* Edit Form */}
        {editing && (
          <div className="mt-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={`text-sm font-medium ${colors.textSecondary}`}>Full Name</label>
                <input
                  type="text"
                  value={editData.full_name}
                  onChange={e => setEditData({ ...editData, full_name: e.target.value })}
                  className={`w-full mt-1 px-3 py-2 rounded-lg ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              <div>
                <label className={`text-sm font-medium ${colors.textSecondary}`}>Phone</label>
                <input
                  type="text"
                  value={editData.phone}
                  onChange={e => setEditData({ ...editData, phone: e.target.value })}
                  className={`w-full mt-1 px-3 py-2 rounded-lg ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              <div>
                <label className={`text-sm font-medium ${colors.textSecondary}`}>Department</label>
                <input
                  type="text"
                  value={editData.department_name}
                  onChange={e => setEditData({ ...editData, department_name: e.target.value })}
                  className={`w-full mt-1 px-3 py-2 rounded-lg ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              <div>
                <label className={`text-sm font-medium ${colors.textSecondary}`}>Course</label>
                <input
                  type="text"
                  value={editData.course}
                  onChange={e => setEditData({ ...editData, course: e.target.value })}
                  className={`w-full mt-1 px-3 py-2 rounded-lg ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
              <div>
                <label className={`text-sm font-medium ${colors.textSecondary}`}>Year of Study</label>
                <input
                  type="text"
                  value={editData.year_of_study}
                  onChange={e => setEditData({ ...editData, year_of_study: e.target.value })}
                  className={`w-full mt-1 px-3 py-2 rounded-lg ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>
            </div>
            <div>
              <label className={`text-sm font-medium ${colors.textSecondary}`}>Bio</label>
              <textarea
                value={editData.bio}
                onChange={e => setEditData({ ...editData, bio: e.target.value })}
                rows={3}
                className={`w-full mt-1 px-3 py-2 rounded-lg ${colors.bgSecondary} ${colors.text} ${colors.border} border focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
                placeholder="Tell us about yourself..."
              />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setEditing(false)} className={`px-4 py-2 rounded-lg border ${colors.border} ${colors.text} hover:bg-gray-100 dark:hover:bg-gray-800 text-sm`}>
                Cancel
              </button>
              <button onClick={handleSaveProfile} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                Save Changes
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User's Posts */}
      <h2 className={`text-xl font-bold ${colors.text}`}>Posts</h2>
      {posts.length === 0 ? (
        <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-8 text-center`}>
          <p className={colors.textSecondary}>No posts yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(post => (
            <PostCard key={post.id} post={post} onDelete={handleDeletePost} />
          ))}
        </div>
      )}
    </div>
  );
}
