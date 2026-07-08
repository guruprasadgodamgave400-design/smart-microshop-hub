import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  LayoutDashboard, 
  Package, 
  PlusCircle, 
  Users, 
  Zap 
} from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { t } = useTranslation();

  const navItems = [
    { path: '/dashboard', label: 'Home', icon: <LayoutDashboard className="h-5 w-5" /> },
    { path: '/inventory', label: 'Stock', icon: <Package className="h-5 w-5" /> },
    { path: '/billing/new', label: 'New Sale', icon: <PlusCircle className="h-6 w-6 text-primary" />, highlight: true },
    { path: '/customers', label: 'Customers', icon: <Users className="h-5 w-5" /> },
    { path: '/ai', label: 'AI Hub', icon: <Zap className="h-5 w-5 text-yellow-500" /> }
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-20 flex items-center justify-around bg-white/95 dark:bg-slate-800/95 border-t border-slate-100 dark:border-slate-700 px-2 py-1.5 backdrop-blur-lg shadow-lg">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            `flex flex-col items-center gap-0.5 py-1 px-3 text-2xs font-bold transition-all duration-200 ${
              item.highlight
                ? 'scale-110 font-black'
                : isActive
                ? 'text-primary font-black'
                : 'text-slate-400 dark:text-slate-500'
            }`
          }
        >
          {item.icon}
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
};
