import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Package, Users, Receipt, ShoppingCart, BookOpen,
  RefreshCw, Settings, LogOut, Store, Truck, Zap, BarChart3, Star,
  UserCog, Globe, Shield, Bell, HelpCircle, Database, Activity,
  FileText, CreditCard, IndianRupee
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';

type NavSection = {
  section: string;
  items: { path: string; label: string; icon: React.ReactNode; badge?: number | string }[];
};

export const Sidebar: React.FC = () => {
  const logout = useAuthStore(state => state.logout);
  const store = useAuthStore(state => state.store);
  const sidebarOpen = useAppStore(state => state.sidebarOpen);
  const toggleSidebar = useAppStore(state => state.toggleSidebar);
  const pendingSyncCount = useAppStore(state => state.pendingSyncCount);

  const navSections: NavSection[] = [
    {
      section: 'Main',
      items: [
        { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
      ],
    },
    {
      section: 'Operations',
      items: [
        { path: '/inventory', label: 'Inventory', icon: <Package className="h-4 w-4" /> },
        { path: '/billing/new', label: 'New Sale / Bill', icon: <Receipt className="h-4 w-4" /> },
        { path: '/orders', label: 'Orders', icon: <ShoppingCart className="h-4 w-4" /> },
        { path: '/cashbook', label: 'Cash Book', icon: <BookOpen className="h-4 w-4" /> },
        { path: '/expenses', label: 'Expenses', icon: <CreditCard className="h-4 w-4" /> },
      ],
    },
    {
      section: 'People',
      items: [
        { path: '/customers', label: 'Customers', icon: <Users className="h-4 w-4" /> },
        { path: '/vendors', label: 'Vendors', icon: <Truck className="h-4 w-4" /> },
        { path: '/employees', label: 'Employees', icon: <UserCog className="h-4 w-4" /> },
      ],
    },
    {
      section: 'Intelligence',
      items: [
        { path: '/ai', label: 'AI Features', icon: <Zap className="h-4 w-4" /> },
        { path: '/analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
        { path: '/reports', label: 'Reports', icon: <FileText className="h-4 w-4" /> },
        { path: '/loyalty', label: 'Loyalty Program', icon: <Star className="h-4 w-4" /> },
      ],
    },
    {
      section: 'Scale',
      items: [
        { path: '/stores', label: 'Multi-Store', icon: <Globe className="h-4 w-4" /> },
        { path: '/admin', label: 'Admin Dashboard', icon: <Shield className="h-4 w-4" /> },
      ],
    },
    {
      section: 'System',
      items: [
        { path: '/sync', label: 'Sync', icon: <RefreshCw className="h-4 w-4" />, badge: pendingSyncCount > 0 ? pendingSyncCount : undefined },
        { path: '/notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
        { path: '/backup', label: 'Backup & Restore', icon: <Database className="h-4 w-4" /> },
        { path: '/activity-logs', label: 'Activity Logs', icon: <Activity className="h-4 w-4" /> },
        { path: '/help', label: 'Help Center', icon: <HelpCircle className="h-4 w-4" /> },
        { path: '/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
      ],
    },
  ];

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-20 flex flex-col w-60 bg-white dark:bg-slate-800 border-r border-slate-100 dark:border-slate-700 transition-transform duration-300 md:translate-x-0 md:static md:h-screen ${
        sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-primary text-white shadow-md shadow-primary/20 flex-shrink-0">
          <Store className="h-4 w-4" />
        </div>
        <div className="overflow-hidden">
          <h1 className="text-sm font-black truncate text-slate-800 dark:text-slate-100">
            {store?.name || 'Smart Microshop'}
          </h1>
          <p className="text-xs font-semibold text-primary truncate">
            {store?.businessCategory || 'Kirana Store'}
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 overflow-y-auto space-y-3.5">
        {navSections.map((section) => (
          <div key={section.section}>
            <p className="text-2xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 px-2.5 mb-1">
              {section.section}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => toggleSidebar(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-primary/10 text-primary dark:bg-primary/20 font-bold'
                        : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-700/50'
                    }`
                  }
                >
                  <div className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="flex items-center justify-center min-w-[18px] h-4 px-1 text-2xs font-bold bg-warning text-white rounded-full">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-700">
        <button
          onClick={() => logout()}
          className="flex items-center gap-2.5 w-full px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-danger dark:text-slate-300 dark:hover:bg-red-950/20 dark:hover:text-red-400 transition-all duration-200"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
