import React, { useState } from 'react';
import { Settings, Moon, Sun, Globe, Bell, Shield, Store, User, ChevronRight } from 'lucide-react';
import { useSettingsStore } from '../../store/useSettingsStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const languages = [
  { code: 'en', name: 'English' }, { code: 'hi', name: 'हिंदी' }, { code: 'mr', name: 'मराठी' },
  { code: 'ta', name: 'தமிழ்' }, { code: 'te', name: 'తెలుగు' }, { code: 'kn', name: 'ಕನ್ನಡ' },
  { code: 'bn', name: 'বাংলা' }, { code: 'gu', name: 'ગુજરાતી' },
];

const SettingsPage: React.FC = () => {
  const { theme, language, setTheme, setLanguage } = useSettingsStore();
  const [notifications, setNotifications] = useState({
    lowStock: true, creditDue: true, orderUpdates: true, dailyReport: false, weeklyReport: true,
  });
  const [activeSection, setActiveSection] = useState<string>('general');

  const sections = [
    { id: 'general', label: 'General', icon: <Settings className="h-4 w-4" /> },
    { id: 'store', label: 'Store Profile', icon: <Store className="h-4 w-4" /> },
    { id: 'language', label: 'Language', icon: <Globe className="h-4 w-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" /> },
    { id: 'security', label: 'Security', icon: <Shield className="h-4 w-4" /> },
    { id: 'account', label: 'Account', icon: <User className="h-4 w-4" /> },
  ];

  const ToggleSwitch = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button type="button" onClick={() => onChange(!value)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${value ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}>
      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${value ? 'translate-x-6' : 'translate-x-1'}`} />
    </button>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Customize your shop management experience</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Nav */}
        <Card variant="elevated" padding="sm" className="lg:col-span-1 h-fit">
          <div className="space-y-0.5">
            {sections.map(s => (
              <button key={s.id} onClick={() => setActiveSection(s.id)}
                className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-semibold transition-all text-left ${activeSection === s.id ? 'bg-primary/10 text-primary' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
                {s.icon} {s.label}
              </button>
            ))}
          </div>
        </Card>

        {/* Content */}
        <div className="lg:col-span-3 space-y-5">
          {activeSection === 'general' && (
            <Card variant="elevated" padding="md">
              <h2 className="text-base font-bold text-slate-800 dark:text-white mb-5">General Settings</h2>
              <div className="space-y-4">
                {/* Theme */}
                <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
                  <div>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Theme</p>
                    <p className="text-xs text-slate-400 font-medium">Choose your preferred color scheme</p>
                  </div>
                  <div className="flex gap-2">
                    {(['light', 'dark', 'system'] as const).map(t => (
                      <button key={t} onClick={() => setTheme(t)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 capitalize flex items-center gap-1.5 transition-all ${theme === t ? 'border-primary bg-primary/10 text-primary' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
                        {t === 'light' ? <Sun className="h-3.5 w-3.5" /> : t === 'dark' ? <Moon className="h-3.5 w-3.5" /> : <Settings className="h-3.5 w-3.5" />}
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Currency */}
                <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
                  <div>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Currency</p>
                    <p className="text-xs text-slate-400 font-medium">Selected: Indian Rupee (₹)</p>
                  </div>
                  <select className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20">
                    <option>₹ INR</option>
                  </select>
                </div>

                {/* GST Inclusive */}
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">GST Inclusive Prices</p>
                    <p className="text-xs text-slate-400 font-medium">Prices displayed include GST by default</p>
                  </div>
                  <ToggleSwitch value={true} onChange={() => {}} />
                </div>
              </div>
            </Card>
          )}

          {activeSection === 'language' && (
            <Card variant="elevated" padding="md">
              <h2 className="text-base font-bold text-slate-800 dark:text-white mb-5">Language Settings</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {languages.map(l => (
                  <button key={l.code} onClick={() => setLanguage(l.code)}
                    className={`p-4 rounded-xl border-2 text-center transition-all ${language === l.code ? 'border-primary bg-primary/10 text-primary' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-primary/30'}`}>
                    <p className="text-base font-bold">{l.name}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{l.code.toUpperCase()}</p>
                    {language === l.code && <Badge variant="primary" className="text-2xs mt-1">Active</Badge>}
                  </button>
                ))}
              </div>
            </Card>
          )}

          {activeSection === 'notifications' && (
            <Card variant="elevated" padding="md">
              <h2 className="text-base font-bold text-slate-800 dark:text-white mb-5">Notification Preferences</h2>
              <div className="space-y-4">
                {[
                  { key: 'lowStock', label: 'Low Stock Alerts', desc: 'Get notified when products fall below minimum stock' },
                  { key: 'creditDue', label: 'Credit Overdue Alerts', desc: 'Alerts for customers who exceed credit limit or are overdue' },
                  { key: 'orderUpdates', label: 'Order Status Updates', desc: 'Notifications for new and updated orders' },
                  { key: 'dailyReport', label: 'Daily Sales Summary', desc: 'Receive a daily report via WhatsApp at 9 PM' },
                  { key: 'weeklyReport', label: 'Weekly Performance Report', desc: 'Weekly analytics report every Monday morning' },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
                    <div>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{item.label}</p>
                      <p className="text-xs text-slate-400 font-medium">{item.desc}</p>
                    </div>
                    <ToggleSwitch
                      value={notifications[item.key as keyof typeof notifications]}
                      onChange={v => setNotifications(n => ({ ...n, [item.key]: v }))}
                    />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeSection === 'security' && (
            <Card variant="elevated" padding="md">
              <h2 className="text-base font-bold text-slate-800 dark:text-white mb-5">Security Settings</h2>
              <div className="space-y-3">
                {[
                  { label: 'Two-Factor Authentication', desc: 'Add OTP verification on login', active: true, badge: 'Enabled' },
                  { label: 'App Lock PIN', desc: 'Require PIN to open the app', active: false, badge: 'Disabled' },
                  { label: 'Session Timeout', desc: 'Auto logout after 30 minutes of inactivity', active: true, badge: '30 min' },
                ].map(s => (
                  <div key={s.label} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                    <div>
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{s.label}</p>
                      <p className="text-xs text-slate-400 font-medium">{s.desc}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={s.active ? 'success' : 'neutral'} className="text-2xs">{s.badge}</Badge>
                      <button className="text-xs font-bold text-primary hover:underline">Change</button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {(activeSection === 'store' || activeSection === 'account') && (
            <Card variant="elevated" padding="md" className="flex flex-col items-center py-12 text-center">
              <Settings className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-400">Configure {activeSection === 'store' ? 'store' : 'account'} details in the onboarding wizard</p>
              <Button size="sm" variant="outline" className="mt-4">Open Wizard</Button>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
