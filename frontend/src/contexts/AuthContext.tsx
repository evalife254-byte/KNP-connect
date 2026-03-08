import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../lib/api';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, fullName: string, password: string) => Promise<void>;
  googleAuth: (googleToken: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('knp_token');
    const savedUser = localStorage.getItem('knp_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      // Refresh user data
      api.get('/api/auth/me').then(res => {
        setUser(res.data);
        localStorage.setItem('knp_user', JSON.stringify(res.data));
      }).catch(() => {
        localStorage.removeItem('knp_token');
        localStorage.removeItem('knp_user');
        setToken(null);
        setUser(null);
      });
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/api/auth/login', { email, password });
    setToken(res.data.access_token);
    setUser(res.data.user);
    localStorage.setItem('knp_token', res.data.access_token);
    localStorage.setItem('knp_user', JSON.stringify(res.data.user));
  };

  const register = async (email: string, username: string, fullName: string, password: string) => {
    const res = await api.post('/api/auth/register', {
      email,
      username,
      full_name: fullName,
      password,
    });
    setToken(res.data.access_token);
    setUser(res.data.user);
    localStorage.setItem('knp_token', res.data.access_token);
    localStorage.setItem('knp_user', JSON.stringify(res.data.user));
  };

  const googleAuth = async (googleToken: string) => {
    const res = await api.post('/api/auth/google', { token: googleToken });
    setToken(res.data.access_token);
    setUser(res.data.user);
    localStorage.setItem('knp_token', res.data.access_token);
    localStorage.setItem('knp_user', JSON.stringify(res.data.user));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('knp_token');
    localStorage.removeItem('knp_user');
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('knp_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, googleAuth, logout, updateUser, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
