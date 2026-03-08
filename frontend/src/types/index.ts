export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  bio: string;
  profile_picture: string;
  cover_photo: string;
  phone: string;
  department_name: string;
  course: string;
  year_of_study: string;
  role: 'user' | 'admin' | 'head_admin' | 'department_head';
  is_active: boolean;
  is_verified: boolean;
  theme_preference: string;
  created_at: string;
  followers_count: number;
  following_count: number;
  posts_count: number;
  is_following?: boolean;
}

export interface PostMedia {
  id: number;
  file_url: string;
  media_type: string;
}

export interface Post {
  id: number;
  content: string;
  post_type: 'regular' | 'official' | 'anonymous' | 'department';
  author: User | null;
  department_id: number | null;
  group_id: number | null;
  is_pinned: boolean;
  tags: string[];
  media: PostMedia[];
  comments_count: number;
  likes_count: number;
  share_count: number;
  is_liked: boolean;
  created_at: string;
}

export interface Comment {
  id: number;
  content: string;
  author: User;
  parent_id: number | null;
  created_at: string;
  replies: Comment[];
}

export interface Group {
  id: number;
  name: string;
  description: string;
  cover_image: string;
  is_private: boolean;
  created_by: number;
  members_count: number;
  is_member: boolean;
  created_at: string;
}

export interface GroupMember {
  id: number;
  user: User;
  role: string;
  joined_at: string;
}

export interface GroupMessage {
  id: number;
  sender: User;
  content: string;
  created_at: string;
}

export interface Department {
  id: number;
  name: string;
  description: string;
  head: User | null;
  is_approved: boolean;
  posts_count: number;
  created_at: string;
}

export interface Notification {
  id: number;
  notification_type: string;
  title: string;
  message: string;
  is_read: boolean;
  link: string | null;
  sender: User | null;
  created_at: string;
}

export interface Message {
  id: number;
  sender: User;
  receiver: User;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  user: User;
  last_message: string;
  last_message_time: string | null;
  unread_count: number;
}

export interface AdminStats {
  total_users: number;
  active_users: number;
  total_posts: number;
  total_groups: number;
  total_departments: number;
  new_users_today: number;
  new_posts_today: number;
  posts_by_type: Record<string, number>;
  users_by_role: Record<string, number>;
  registration_trend: { date: string; count: number }[];
  posts_trend: { date: string; count: number }[];
}

export interface UserSettings {
  email_notifications: boolean;
  push_notifications: boolean;
  show_online_status: boolean;
  private_profile: boolean;
  dashboard_widgets: string[] | null;
  sidebar_collapsed: boolean;
  language: string;
}
