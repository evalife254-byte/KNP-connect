import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Theme = 'light' | 'dark' | 'smart';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  colors: ThemeColors;
}

interface ThemeColors {
  bg: string;
  bgSecondary: string;
  bgCard: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  primaryHover: string;
  accent: string;
  sidebar: string;
  sidebarText: string;
  navBg: string;
}

const themes: Record<Theme, ThemeColors> = {
  light: {
    bg: 'bg-gray-50',
    bgSecondary: 'bg-white',
    bgCard: 'bg-white',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    border: 'border-gray-200',
    primary: 'bg-blue-600',
    primaryHover: 'hover:bg-blue-700',
    accent: 'text-blue-600',
    sidebar: 'bg-white',
    sidebarText: 'text-gray-700',
    navBg: 'bg-white',
  },
  dark: {
    bg: 'bg-gray-950',
    bgSecondary: 'bg-gray-900',
    bgCard: 'bg-gray-900',
    text: 'text-gray-100',
    textSecondary: 'text-gray-400',
    border: 'border-gray-800',
    primary: 'bg-blue-600',
    primaryHover: 'hover:bg-blue-700',
    accent: 'text-blue-400',
    sidebar: 'bg-gray-900',
    sidebarText: 'text-gray-300',
    navBg: 'bg-gray-900',
  },
  smart: {
    bg: 'bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950',
    bgSecondary: 'bg-slate-900/80',
    bgCard: 'bg-slate-900/60 backdrop-blur-sm',
    text: 'text-white',
    textSecondary: 'text-cyan-200',
    border: 'border-cyan-800/30',
    primary: 'bg-gradient-to-r from-cyan-500 to-blue-600',
    primaryHover: 'hover:from-cyan-400 hover:to-blue-500',
    accent: 'text-cyan-400',
    sidebar: 'bg-slate-900/90 backdrop-blur-sm',
    sidebarText: 'text-cyan-200',
    navBg: 'bg-slate-900/90 backdrop-blur-sm',
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('knp_theme');
    return (saved as Theme) || 'light';
  });

  useEffect(() => {
    localStorage.setItem('knp_theme', theme);
    document.documentElement.classList.remove('light', 'dark');
    if (theme === 'dark' || theme === 'smart') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  const setTheme = (t: Theme) => setThemeState(t);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, colors: themes[theme] }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
