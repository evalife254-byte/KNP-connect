import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Share2, Download, MoreHorizontal, Pin, Trash2, Eye } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../lib/api';
import type { Post, Comment } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function timeAgo(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString();
}

interface PostCardProps {
  post: Post;
  onDelete?: (id: number) => void;
  onUpdate?: (post: Post) => void;
}

export default function PostCard({ post, onDelete }: PostCardProps) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [liked, setLiked] = useState(post.is_liked);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const [shareCount, setShareCount] = useState(post.share_count);

  const handleLike = async () => {
    try {
      const res = await api.post(`/api/posts/${post.id}/like`);
      setLiked(res.data.is_liked);
      setLikesCount(prev => res.data.is_liked ? prev + 1 : prev - 1);
    } catch (err) { /* ignore */ }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    try {
      const res = await api.post(`/api/posts/${post.id}/comments`, { content: newComment });
      setComments(prev => [res.data, ...prev]);
      setNewComment('');
    } catch (err) { /* ignore */ }
  };

  const loadComments = async () => {
    if (!showComments) {
      try {
        const res = await api.get(`/api/posts/${post.id}/comments`);
        setComments(res.data);
      } catch (err) { /* ignore */ }
    }
    setShowComments(!showComments);
  };

  const handleShare = async () => {
    try {
      await api.post(`/api/posts/${post.id}/share`);
      setShareCount(prev => prev + 1);
      if (navigator.share) {
        navigator.share({ title: 'KNP Connect Post', text: post.content, url: window.location.origin });
      }
    } catch (err) { /* ignore */ }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/api/posts/${post.id}`);
      onDelete?.(post.id);
    } catch (err) { /* ignore */ }
    setShowMenu(false);
  };

  const isOwner = user?.id === post.author?.id;
  const isAdmin = user?.role === 'admin' || user?.role === 'head_admin';
  const isOfficial = post.post_type === 'official' || post.post_type === 'department';

  return (
    <div className={`${colors.bgCard} rounded-2xl border ${colors.border} ${post.is_pinned ? 'ring-2 ring-blue-500' : ''} overflow-hidden transition-all hover:shadow-md`}>
      {/* Post Header */}
      <div className="p-4 pb-0">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {post.post_type === 'anonymous' ? (
              <div className="w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white">
                <Eye size={18} />
              </div>
            ) : post.author?.profile_picture ? (
              <Link to={`/profile/${post.author.id}`}>
                <img
                  src={post.author.profile_picture.startsWith('http') ? post.author.profile_picture : `${API_URL}${post.author.profile_picture}`}
                  alt={post.author.full_name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              </Link>
            ) : (
              <Link to={`/profile/${post.author?.id}`}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                  {post.author?.full_name?.charAt(0)?.toUpperCase()}
                </div>
              </Link>
            )}
            <div>
              <div className="flex items-center gap-2">
                {post.post_type === 'anonymous' ? (
                  <span className={`font-semibold ${colors.text}`}>Anonymous</span>
                ) : (
                  <Link to={`/profile/${post.author?.id}`} className={`font-semibold ${colors.text} hover:underline`}>
                    {post.author?.full_name}
                  </Link>
                )}
                {isOfficial && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                    OFFICIAL
                  </span>
                )}
                {post.author?.role === 'admin' || post.author?.role === 'head_admin' ? (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                    {post.author.role === 'head_admin' ? 'HEAD ADMIN' : 'ADMIN'}
                  </span>
                ) : null}
                {post.is_pinned && <Pin size={14} className="text-blue-500" />}
              </div>
              <p className={`text-xs ${colors.textSecondary}`}>
                {post.post_type !== 'anonymous' && `@${post.author?.username} · `}{timeAgo(post.created_at)}
              </p>
            </div>
          </div>
          {(isOwner || isAdmin) && (
            <div className="relative">
              <button onClick={() => setShowMenu(!showMenu)} className={`p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 ${colors.textSecondary}`}>
                <MoreHorizontal size={18} />
              </button>
              {showMenu && (
                <div className={`absolute right-0 mt-1 w-40 ${colors.bgCard} border ${colors.border} rounded-xl shadow-lg z-10 overflow-hidden`}>
                  <button onClick={handleDelete} className="flex items-center gap-2 w-full px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm">
                    <Trash2 size={14} /> Delete Post
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-3">
        <p className={`${colors.text} whitespace-pre-wrap`}>{post.content}</p>
        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {post.tags.map((tag, i) => (
              <span key={i} className={`text-xs px-2 py-0.5 rounded-full ${colors.accent} bg-blue-50 dark:bg-blue-900/30`}>
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Media */}
      {post.media && post.media.length > 0 && (
        <div className={`${post.media.length > 1 ? 'grid grid-cols-2 gap-0.5' : ''}`}>
          {post.media.map(m => (
            <div key={m.id} className="relative group">
              {m.media_type === 'video' ? (
                <video src={`${API_URL}${m.file_url}`} controls className="w-full max-h-96 object-cover" />
              ) : (
                <img src={`${API_URL}${m.file_url}`} alt="" className="w-full max-h-96 object-cover" />
              )}
              <a
                href={`${API_URL}${m.file_url}`}
                download
                className="absolute bottom-2 right-2 p-2 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Download size={16} />
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className={`px-4 py-3 flex items-center justify-between border-t ${colors.border}`}>
        <button onClick={handleLike} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${liked ? 'text-red-500' : colors.textSecondary} hover:bg-red-50 dark:hover:bg-red-900/20`}>
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
          <span className="text-sm">{likesCount}</span>
        </button>
        <button onClick={loadComments} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${colors.textSecondary} hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors`}>
          <MessageCircle size={18} />
          <span className="text-sm">{post.comments_count}</span>
        </button>
        <button onClick={handleShare} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${colors.textSecondary} hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors`}>
          <Share2 size={18} />
          <span className="text-sm">{shareCount}</span>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className={`px-4 pb-4 border-t ${colors.border}`}>
          <form onSubmit={handleComment} className="flex gap-2 mt-3">
            <input
              type="text"
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className={`flex-1 px-3 py-2 rounded-full ${colors.bgSecondary} ${colors.text} ${colors.border} border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-full text-sm hover:bg-blue-700 transition">
              Post
            </button>
          </form>
          <div className="mt-3 space-y-3 max-h-60 overflow-y-auto">
            {comments.map(c => (
              <div key={c.id} className="flex gap-2">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-white text-xs font-bold">
                  {c.author.full_name.charAt(0).toUpperCase()}
                </div>
                <div className={`flex-1 ${colors.bgSecondary} rounded-xl px-3 py-2`}>
                  <Link to={`/profile/${c.author.id}`} className={`font-semibold text-xs ${colors.text} hover:underline`}>{c.author.full_name}</Link>
                  <p className={`text-sm ${colors.text}`}>{c.content}</p>
                  <p className={`text-xs ${colors.textSecondary} mt-1`}>{timeAgo(c.created_at)}</p>
                </div>
              </div>
            ))}
            {comments.length === 0 && <p className={`text-sm ${colors.textSecondary} text-center py-2`}>No comments yet</p>}
          </div>
        </div>
      )}
    </div>
  );
}
