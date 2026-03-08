import { useState, useRef } from 'react';
import { Image, Video, Eye, Send, X, Tag } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import api from '../lib/api';
import type { Post } from '../types';

interface CreatePostProps {
  onPostCreated: (post: Post) => void;
  groupId?: number;
  departmentId?: number;
}

export default function CreatePost({ onPostCreated, groupId, departmentId }: CreatePostProps) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [tags, setTags] = useState('');
  const [showTags, setShowTags] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const isOfficial = user?.role === 'admin' || user?.role === 'head_admin' || user?.role === 'department_head';

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    setFiles(prev => [...prev, ...selected]);
    selected.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPreviews(prev => [...prev, ev.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && files.length === 0) return;
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('content', content);
      formData.append('post_type', isAnonymous ? 'anonymous' : (isOfficial && departmentId ? 'department' : (isOfficial ? 'official' : 'regular')));
      formData.append('tags', tags);
      if (groupId) formData.append('group_id', String(groupId));
      if (departmentId) formData.append('department_id', String(departmentId));
      files.forEach(file => formData.append('files', file));

      const res = await api.post('/api/posts/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onPostCreated(res.data);
      setContent('');
      setFiles([]);
      setPreviews([]);
      setTags('');
      setIsAnonymous(false);
      setShowTags(false);
    } catch (err) {
      console.error('Failed to create post:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`${colors.bgCard} rounded-2xl border ${colors.border} p-4`}>
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex-shrink-0 flex items-center justify-center text-white font-bold">
          {isAnonymous ? '?' : user?.full_name?.charAt(0)?.toUpperCase()}
        </div>
        <div className="flex-1">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder={isAnonymous ? "Post anonymously..." : "What's on your mind?"}
            className={`w-full resize-none ${colors.bgSecondary} ${colors.text} rounded-xl p-3 border ${colors.border} focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]`}
          />

          {/* File Previews */}
          {previews.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {previews.map((preview, i) => (
                <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden">
                  {files[i]?.type.startsWith('video/') ? (
                    <video src={preview} className="w-full h-full object-cover" />
                  ) : (
                    <img src={preview} alt="" className="w-full h-full object-cover" />
                  )}
                  <button onClick={() => removeFile(i)} className="absolute top-0.5 right-0.5 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Tags Input */}
          {showTags && (
            <input
              type="text"
              value={tags}
              onChange={e => setTags(e.target.value)}
              placeholder="Add tags (comma separated)..."
              className={`w-full mt-2 px-3 py-2 rounded-lg ${colors.bgSecondary} ${colors.text} ${colors.border} border text-sm focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
          )}

          {/* Actions */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex gap-1">
              <input
                ref={fileRef}
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => { if (fileRef.current) { fileRef.current.accept = 'image/*'; fileRef.current.click(); } }}
                className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 ${colors.textSecondary} transition`}
                title="Add photo"
              >
                <Image size={20} />
              </button>
              <button
                type="button"
                onClick={() => { if (fileRef.current) { fileRef.current.accept = 'video/*'; fileRef.current.click(); } }}
                className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 ${colors.textSecondary} transition`}
                title="Add video"
              >
                <Video size={20} />
              </button>
              <button
                type="button"
                onClick={() => setIsAnonymous(!isAnonymous)}
                className={`p-2 rounded-lg transition ${isAnonymous ? 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300' : `hover:bg-gray-100 dark:hover:bg-gray-800 ${colors.textSecondary}`}`}
                title="Post anonymously"
              >
                <Eye size={20} />
              </button>
              <button
                type="button"
                onClick={() => setShowTags(!showTags)}
                className={`p-2 rounded-lg transition ${showTags ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300' : `hover:bg-gray-100 dark:hover:bg-gray-800 ${colors.textSecondary}`}`}
                title="Add tags"
              >
                <Tag size={20} />
              </button>
            </div>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || (!content.trim() && files.length === 0)}
              className="flex items-center gap-2 px-5 py-2 bg-blue-600 text-white rounded-full text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <Send size={16} />
              {isSubmitting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
