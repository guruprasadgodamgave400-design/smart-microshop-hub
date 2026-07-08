import React, { useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { MobileBottomNav } from './MobileBottomNav';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';

export const AppLayout: React.FC = () => {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const store = useAuthStore(state => state.store);
  const setOnlineStatus = useAppStore(state => state.setOnlineStatus);
  const sidebarOpen = useAppStore(state => state.sidebarOpen);
  const toggleSidebar = useAppStore(state => state.toggleSidebar);

  // Sync network status changes
  useEffect(() => {
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus]);

  // Auth Guard: If not logged in, redirect to Landing/Login
  if (!isAuthenticated) {
    return <Navigate to="/landing" replace />;
  }

  // Onboarding Guard: If store onboarding not complete, redirect to onboarding wizard
  if (isAuthenticated && (!store || !store.onboardingComplete)) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* Collapsible Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-10 bg-slate-900/40 backdrop-blur-xs md:hidden"
          onClick={() => toggleSidebar(false)}
        />
      )}

      {/* Sidebar Nav */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header toolbar */}
        <Header />

        {/* Scrollable Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 md:pb-6">
          <div className="max-w-7xl mx-auto animate-fade-in">
            <Outlet />
          </div>
        </main>

        {/* Mobile Nav tab-bar */}
        <MobileBottomNav />
      </div>
    </div>
  );
};
export default AppLayout;
