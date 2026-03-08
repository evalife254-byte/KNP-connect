import { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import PostCard from '../components/PostCard';
import CreatePost from '../components/CreatePost';
import api from '../lib/api';
import type { Post } from '../types';
import { TrendingUp, Flame, Clock } from 'lucide-react';

export default function Feed() {
  const { colors } = useTheme();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');

  useEffect(() => {
    loadPosts();
  }, [filter]);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filter) params.post_type = filter;
      const res = await api.get('/api/posts/', { params });
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const handlePostCreated = (post: Post) => {
    setPosts(prev => [post, ...prev]);
  };

  const handleDelete = (id: number) => {
    setPosts(prev => prev.filter(p => p.id !== id));
  };

  const filters = [
    { value: '', label: 'All Posts', icon: Flame },
    { value: 'official', label: 'Official', icon: TrendingUp },
    { value: 'anonymous', label: 'Anonymous', icon: Clock },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {filters.map(f => {
          const Icon = f.icon;
          return (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                filter === f.value
                  ? 'bg-blue-600 text-white shadow-lg'
                  : `${colors.bgCard} ${colors.text} border ${colors.border} hover:bg-gray-100 dark:hover:bg-gray-800`
              }`}
            >
              <Icon size={16} />
              {f.label}
            </button>
          );
        })}
      </div>

      <CreatePost onPostCreated={handlePostCreated} />

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4 animate-pulse`}>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-700" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/3" />
                  <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/4" />
                </div>
              </div>
              <div className="mt-3 space-y-2">
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded" />
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-12 text-center`}>
          <Flame className={`mx-auto ${colors.textSecondary} mb-4`} size={48} />
          <h3 className={`text-xl font-semibold ${colors.text} mb-2`}>No posts yet</h3>
          <p className={colors.textSecondary}>Be the first to share something with the KNP community!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map(post => (
            <PostCard key={post.id} post={post} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
