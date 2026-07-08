import React, { useState } from 'react';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, IndianRupee, ShoppingCart, Users, Package } from 'lucide-react';
import { Card } from '../../components/ui/Card';

const monthlyData = [
  { month: 'Jan', revenue: 280000, expenses: 45000, profit: 235000 },
  { month: 'Feb', revenue: 310000, expenses: 48000, profit: 262000 },
  { month: 'Mar', revenue: 295000, expenses: 46000, profit: 249000 },
  { month: 'Apr', revenue: 340000, expenses: 52000, profit: 288000 },
  { month: 'May', revenue: 325000, expenses: 49000, profit: 276000 },
  { month: 'Jun', revenue: 380000, expenses: 55000, profit: 325000 },
  { month: 'Jul', revenue: 395000, expenses: 58000, profit: 337000 },
];

const hourlyData = Array.from({ length: 14 }, (_, i) => ({
  hour: `${i + 8}:00`,
  sales: Math.round(500 + Math.random() * 3000),
}));

const categoryRevenue = [
  { name: 'Grocery', value: 42000, color: '#2563EB' },
  { name: 'Dairy', value: 18000, color: '#16A34A' },
  { name: 'Snacks', value: 14000, color: '#F59E0B' },
  { name: 'Beverages', value: 11000, color: '#8B5CF6' },
  { name: 'Others', value: 15000, color: '#94A3B8' },
];

const AnalyticsDashboard: React.FC = () => {
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month');

  const kpis = [
    { label: 'Monthly Revenue', value: '₹3,95,000', change: '+8.4%', positive: true, icon: <IndianRupee className="h-5 w-5 text-primary" />, bg: 'bg-primary/10' },
    { label: 'Net Profit', value: '₹3,37,000', change: '+12.1%', positive: true, icon: <TrendingUp className="h-5 w-5 text-success" />, bg: 'bg-success/10' },
    { label: 'Total Orders', value: '1,842', change: '+18.3%', positive: true, icon: <ShoppingCart className="h-5 w-5 text-warning" />, bg: 'bg-warning/10' },
    { label: 'New Customers', value: '84', change: '+5.6%', positive: true, icon: <Users className="h-5 w-5 text-purple-500" />, bg: 'bg-purple-100 dark:bg-purple-900/20' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Analytics Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Business performance overview</p>
        </div>
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          {(['week', 'month', 'quarter', 'year'] as const).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${period === p ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(kpi => (
          <Card key={kpi.label} variant="elevated" padding="md" className="hover:scale-[1.02] transition-transform">
            <div className="flex items-start justify-between mb-3">
              <div className={`h-10 w-10 rounded-xl ${kpi.bg} flex items-center justify-center`}>{kpi.icon}</div>
              <span className={`text-xs font-bold ${kpi.positive ? 'text-success' : 'text-danger'}`}>{kpi.change}</span>
            </div>
            <p className="text-xl font-black text-slate-800 dark:text-white">{kpi.value}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{kpi.label}</p>
          </Card>
        ))}
      </div>

      <Card variant="elevated" padding="md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Revenue vs Profit Trend</h3>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" />Revenue</div>
            <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-success" />Profit</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={monthlyData}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1} /><stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#16A34A" stopOpacity={0.1} /><stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
            <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2} fill="url(#revGrad)" />
            <Area type="monotone" dataKey="profit" stroke="#16A34A" strokeWidth={2} fill="url(#profGrad)" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Sales by Hour (Today)</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={hourlyData}>
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} interval={1} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="sales" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Revenue by Category</h3>
          <div className="flex gap-4 items-start">
            <ResponsiveContainer width="40%" height={150}>
              <PieChart>
                <Pie data={categoryRevenue} dataKey="value" cx="50%" cy="50%" innerRadius={35} outerRadius={65} paddingAngle={2}>
                  {categoryRevenue.map((c, i) => <Cell key={i} fill={c.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-2">
              {categoryRevenue.map(cat => (
                <div key={cat.name} className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300 flex-1">{cat.name}</span>
                  <span className="text-xs font-black text-slate-700 dark:text-slate-200">₹{(cat.value/1000).toFixed(0)}k</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Performance Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { metric: 'Avg Order Value', value: '₹214', trend: '+6%', positive: true },
            { metric: 'Profit Margin', value: '23.1%', trend: '+1.2%', positive: true },
            { metric: 'Stock Turnover', value: '3.8x', trend: '+0.4x', positive: true },
            { metric: 'Credit Collection', value: '82%', trend: '-3%', positive: false },
          ].map(kpi => (
            <div key={kpi.metric} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <p className="text-xs text-slate-400 font-semibold">{kpi.metric}</p>
              <p className="text-xl font-black text-slate-800 dark:text-white mt-1">{kpi.value}</p>
              <div className={`flex items-center gap-1 mt-1 text-xs font-bold ${kpi.positive ? 'text-success' : 'text-danger'}`}>
                {kpi.positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {kpi.trend} vs last month
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AnalyticsDashboard;
