import { create } from 'zustand';

interface AppState {
  sidebarOpen: boolean;
  darkMode: boolean;
  language: string;
  isOnline: boolean;
  isSyncing: boolean;
  pendingSyncCount: number;
  
  toggleSidebar: (open?: boolean) => void;
  setDarkMode: (dark: boolean) => void;
  setLanguage: (lang: string) => void;
  setOnlineStatus: (online: boolean) => void;
  setSyncStatus: (syncing: boolean, pendingCount?: number) => void;
}

const getInitialDarkMode = (): boolean => {
  if (typeof window === 'undefined') return false;
  const stored = localStorage.getItem('theme');
  if (stored) return stored === 'dark';
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const getInitialLanguage = (): string => {
  if (typeof window === 'undefined') return 'en';
  return localStorage.getItem('language') || 'en';
};

export const useAppStore = create<AppState>((set, get) => {
  // Initialize dark mode class on html tag
  const initialDark = getInitialDarkMode();
  if (typeof document !== 'undefined') {
    if (initialDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  return {
    sidebarOpen: false,
    darkMode: initialDark,
    language: getInitialLanguage(),
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSyncing: false,
    pendingSyncCount: 0,

    toggleSidebar: (open) => set((state) => ({ 
      sidebarOpen: open !== undefined ? open : !state.sidebarOpen 
    })),

    setDarkMode: (dark) => {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
      if (typeof document !== 'undefined') {
        if (dark) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
      set({ darkMode: dark });
    },

    setLanguage: (lang) => {
      localStorage.setItem('language', lang);
      set({ language: lang });
    },

    setOnlineStatus: (online) => set({ isOnline: online }),
    
    setSyncStatus: (syncing, pendingCount) => set((state) => ({
      isSyncing: syncing,
      pendingSyncCount: pendingCount !== undefined ? pendingCount : state.pendingSyncCount
    }))
  };
});
