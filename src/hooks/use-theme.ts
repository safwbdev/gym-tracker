import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { storageService } from '../services/storageService';

const THEME_KEY = 'pulsetrack:theme';

function applyTheme(theme: 'dark' | 'light' | 'system') {
  const root = document.documentElement;
  if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.toggle('dark', prefersDark);
  } else {
    root.classList.toggle('dark', theme === 'dark');
  }
}

/** Read the best available theme before a user is loaded */
export function getInitialTheme(): 'dark' | 'light' | 'system' {
  return (storageService.get<'dark' | 'light' | 'system'>(THEME_KEY)) ?? 'dark';
}

export function useTheme() {
  const { currentUser, updateSettings } = useAuthStore();

  const theme: 'dark' | 'light' | 'system' =
    currentUser?.settings?.theme ?? getInitialTheme();

  // Apply to DOM whenever theme value changes
  useEffect(() => {
    applyTheme(theme);

    // Keep a bare key so the initial HTML class can be set before auth loads
    storageService.set(THEME_KEY, theme);
  }, [theme]);

  // Listen for system preference changes when theme === 'system'
  useEffect(() => {
    if (theme !== 'system') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => applyTheme('system');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [theme]);

  const setTheme = (next: 'dark' | 'light' | 'system') => {
    storageService.set(THEME_KEY, next);
    applyTheme(next);
    if (currentUser) {
      updateSettings({ theme: next });
    }
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return { theme, setTheme, toggleTheme, isDark: theme === 'dark' };
}
