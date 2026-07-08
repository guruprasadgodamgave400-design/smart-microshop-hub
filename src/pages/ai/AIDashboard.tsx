import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ChevronRight, BarChart3, Camera, Eye, MessageSquare } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const aiFeatures = [
  { icon: '🤖', title: 'Business Advisor', desc: '5 new insights based on your store data', path: '/ai/advisor', badge: '5 Insights', badgeVariant: 'primary' as const, status: 'active' },
  { icon: '📊', title: 'Profit Simulator', desc: 'Simulate pricing & stocking scenarios', path: '/ai/simulator', badge: 'Interactive', badgeVariant: 'info' as const, status: 'active' },
  { icon: '📷', title: 'Receipt OCR', desc: 'Scan & auto-import vendor invoices', path: '/inventory/ocr', badge: 'AI-Powered', badgeVariant: 'success' as const, status: 'active' },
  { icon: '📦', title: 'Demand Forecast', desc: 'Predict which items to reorder & when', path: '/ai', badge: 'Coming Soon', badgeVariant: 'neutral' as const, status: 'coming_soon' },
  { icon: '💬', title: 'Smart WhatsApp Bot', desc: 'Auto-reply customer credit & order queries', path: '/ai', badge: 'Beta', badgeVariant: 'warning' as const, status: 'beta' },
  { icon: '🔍', title: 'Customer Behavior Analysis', desc: 'Predict churn & personalize offers', path: '/ai', badge: 'Pro', badgeVariant: 'primary' as const, status: 'pro' },
];

const AIDashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
          <Zap className="h-5 w-5 text-yellow-500" /> AI Features Hub
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Intelligent tools powered by machine learning</p>
      </div>

      {/* AI Model Status */}
      <Card variant="glass" padding="md" className="border-primary/20 bg-gradient-to-r from-primary/5 to-indigo-500/5">
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-primary text-white shadow-lg shadow-primary/30 flex-shrink-0">
            <Zap className="h-7 w-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="text-base font-bold text-slate-800 dark:text-white">AI Model Online</p>
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" />
            </div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Trained on 180 days · 1,842 transactions · 92% confidence
            </p>
          </div>
          <div className="ml-auto">
            <Badge variant="success" className="text-xs">Active</Badge>
          </div>
        </div>
      </Card>

      {/* AI Features Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {aiFeatures.map(feature => (
          <Card
            key={feature.title}
            variant="interactive"
            padding="md"
            onClick={() => navigate(feature.path)}
            className={feature.status === 'coming_soon' ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''}
          >
            <div className="flex items-start gap-4">
              <span className="text-3xl flex-shrink-0">{feature.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{feature.title}</p>
                  <Badge variant={feature.badgeVariant} className="text-2xs">{feature.badge}</Badge>
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{feature.desc}</p>
              </div>
              <ChevronRight className="h-4.5 w-4.5 text-slate-300 dark:text-slate-600 flex-shrink-0" />
            </div>
          </Card>
        ))}
      </div>

      {/* AI Usage Stats */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">AI Usage This Month</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Receipts Scanned', value: '34', icon: '📷' },
            { label: 'Insights Generated', value: '142', icon: '💡' },
            { label: 'Predictions Made', value: '89', icon: '🔮' },
            { label: 'Actions Taken', value: '23', icon: '✅' },
          ].map(s => (
            <div key={s.label} className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <span className="text-2xl block mb-1">{s.icon}</span>
              <p className="text-xl font-black text-slate-800 dark:text-white">{s.value}</p>
              <p className="text-2xs font-semibold text-slate-500 dark:text-slate-400">{s.label}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AIDashboard;
