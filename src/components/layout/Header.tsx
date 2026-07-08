import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Menu, Sun, Moon, Wifi, WifiOff, Bell, User, Zap } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../ui/Button';

export const Header: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toggleSidebar = useAppStore(state => state.toggleSidebar);
  const darkMode = useAppStore(state => state.darkMode);
  const setDarkMode = useAppStore(state => state.setDarkMode);
  const isOnline = useAppStore(state => state.isOnline);
  const user = useAuthStore(state => state.user);

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between px-4 md:px-6 py-3 bg-white/80 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700 backdrop-blur-md">
      {/* Left section: Toggle Menu & Store Name */}
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="sm" 
          className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
          onClick={() => toggleSidebar(true)}
          icon={<Menu className="h-5 w-5" />}
        />
        <h2 className="hidden md:block text-sm font-bold text-slate-800 dark:text-slate-100">
          Smart Microshop Hub
        </h2>
      </div>

      {/* Right section: Network status, AI Shortcut, Theme, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Network status (Clickable -> /sync) */}
        <button
          onClick={() => navigate('/sync')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
            isOnline 
              ? 'bg-success/10 border-success/30 text-success hover:bg-success/20' 
              : 'bg-danger/10 border-danger/30 text-danger pulse-amber hover:bg-danger/20'
          }`}
        >
          {isOnline ? (
            <>
              <Wifi className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('onlineStatus')}</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t('offlineStatus')}</span>
            </>
          )}
        </button>

        {/* AI Advisor Shortcut */}
        <button
          onClick={() => navigate('/ai')}
          className="p-2 rounded-xl text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 transition-colors"
          title="AI Features Hub"
        >
          <Zap className="h-4.5 w-4.5" />
        </button>

        {/* Dark Mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5" />}
        </button>

        {/* Notifications (Clickable -> /notifications) */}
        <button
          onClick={() => navigate('/notifications')}
          className="relative p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-danger animate-pulse" />
        </button>

        {/* Profile Info (Clickable -> /settings) */}
        <button
          onClick={() => navigate('/settings')}
          className="flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-700 text-left hover:opacity-80 transition-opacity"
        >
          <div className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary dark:bg-primary/20 font-bold text-xs">
            {user?.name ? user.name.charAt(0) : 'O'}
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate max-w-28">
              {user?.name || 'Owner'}
            </p>
            <p className="text-2xs font-semibold text-slate-400">
              {user?.phone || 'Account'}
            </p>
          </div>
        </button>
      </div>
    </header>
  );
};
