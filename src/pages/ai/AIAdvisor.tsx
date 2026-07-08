import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, TrendingUp, AlertTriangle, BarChart3, Star, RefreshCw, ChevronRight, Lightbulb } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const insights = [
  {
    id: 1, type: 'opportunity', priority: 'high', title: 'Stock Up Before Weekend',
    body: 'Your Friday & Saturday sales are 38% higher on Dairy & Snacks. Consider stocking up on Amul Butter, Cheese, and Maggi by Thursday.',
    impact: '+₹8,200 estimated extra revenue', action: 'Create Purchase Order', icon: '📈',
  },
  {
    id: 2, type: 'risk', priority: 'high', title: 'Priya Sharma — Credit Risk',
    body: 'Priya Sharma is 64% over her credit limit (₹8,200 outstanding vs ₹5,000 limit). Last payment was 32 days ago.',
    impact: '₹3,200 at risk', action: 'Send WhatsApp Reminder', icon: '⚠️',
  },
  {
    id: 3, type: 'optimization', priority: 'medium', title: 'Dead Stock Alert: Britannia',
    body: 'Britannia NutriChoice biscuits haven\'t sold in 18 days and expire in 12 days. Consider a discount to clear stock.',
    impact: 'Save ₹1,200 in waste', action: 'Apply Discount', icon: '🏷️',
  },
  {
    id: 4, type: 'opportunity', priority: 'medium', title: 'Profitable Category: Dairy',
    body: 'Your Dairy category has a 22% profit margin this month — your highest. Consider expanding your Dairy assortment.',
    impact: 'Potentially +₹12,000/month', action: 'View Dairy Products', icon: '🥛',
  },
  {
    id: 5, type: 'tip', priority: 'low', title: 'Enable Loyalty for 12 Customers',
    body: '12 high-value customers don\'t have loyalty points enabled. Turning it on could increase repeat visits.',
    impact: '+15% retention estimated', action: 'Enable Loyalty', icon: '⭐',
  },
];

const AIAdvisor: React.FC = () => {
  const navigate = useNavigate();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(r => setTimeout(r, 1500));
    setIsRefreshing(false);
  };

  const filtered = activeFilter === 'all' ? insights : insights.filter(i => i.type === activeFilter);

  const priorityColor = { high: 'danger', medium: 'warning', low: 'info' } as const;
  const typeConfig = {
    opportunity: { label: 'Opportunity', variant: 'success' as const },
    risk: { label: 'Risk Alert', variant: 'danger' as const },
    optimization: { label: 'Optimization', variant: 'warning' as const },
    tip: { label: 'Tip', variant: 'info' as const },
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl font-black text-slate-800 dark:text-white">AI Business Advisor</h1>
            <Badge variant="primary" className="text-2xs">Powered by AI</Badge>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Personalized insights for your store</p>
        </div>
        <Button size="sm" variant="outline" loading={isRefreshing} onClick={handleRefresh} icon={<RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}>
          Refresh
        </Button>
      </div>

      {/* Score Card */}
      <Card variant="glass" padding="md" className="bg-gradient-to-br from-primary/10 to-indigo-500/10 border-primary/20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-primary text-white shadow-xl shadow-primary/30">
              <Zap className="h-8 w-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">AI Confidence Score</p>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-black text-primary">92</span>
                <span className="text-sm font-semibold text-slate-500 mb-1">/100</span>
              </div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Based on 180 days of your store data</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 sm:ml-auto">
            {[
              { label: 'Insights', value: insights.length.toString() },
              { label: 'High Priority', value: insights.filter(i => i.priority === 'high').length.toString() },
              { label: 'Est. Impact', value: '+₹20k' },
            ].map(s => (
              <div key={s.label} className="text-center bg-white/50 dark:bg-slate-800/50 rounded-xl px-4 py-2">
                <p className="text-base font-black text-slate-800 dark:text-white">{s.value}</p>
                <p className="text-2xs font-semibold text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['all', 'opportunity', 'risk', 'optimization', 'tip'].map(f => (
          <button key={f} onClick={() => setActiveFilter(f)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold capitalize border transition-all ${activeFilter === f ? 'bg-primary border-primary text-white' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
            {f === 'all' ? 'All Insights' : f}
          </button>
        ))}
      </div>

      {/* Insights List */}
      <div className="space-y-4">
        {filtered.map(insight => (
          <Card key={insight.id} variant="elevated" padding="md" className={`border-l-4 ${
            insight.type === 'risk' ? 'border-l-danger' :
            insight.type === 'opportunity' ? 'border-l-success' :
            insight.type === 'optimization' ? 'border-l-warning' :
            'border-l-primary'
          }`}>
            <div className="flex gap-4">
              <span className="text-2xl flex-shrink-0">{insight.icon}</span>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{insight.title}</p>
                  <Badge variant={typeConfig[insight.type as keyof typeof typeConfig]?.variant || 'neutral'} className="text-2xs">
                    {typeConfig[insight.type as keyof typeof typeConfig]?.label}
                  </Badge>
                  <Badge variant={priorityColor[insight.priority as keyof typeof priorityColor]} className="text-2xs capitalize">
                    {insight.priority}
                  </Badge>
                </div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300 leading-relaxed mb-3">{insight.body}</p>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-success">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {insight.impact}
                  </div>
                  <Button size="sm" variant="outline" icon={<ChevronRight className="h-3.5 w-3.5" />}>
                    {insight.action}
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Profit Simulator CTA */}
      <Card variant="glass" padding="md" className="border-purple-200 dark:border-purple-800/30 bg-purple-50 dark:bg-purple-900/10 cursor-pointer hover:border-purple-400 transition-all" onClick={() => navigate('/ai/simulator')}>
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-purple-500 text-white flex items-center justify-center flex-shrink-0">
            <BarChart3 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white mb-0.5">AI Profit Simulator</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Simulate pricing, stocking, and promotion scenarios</p>
          </div>
          <ChevronRight className="h-4.5 w-4.5 text-slate-400 ml-auto" />
        </div>
      </Card>
    </div>
  );
};

export default AIAdvisor;
