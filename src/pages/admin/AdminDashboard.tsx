import React, { useState } from 'react';
import { Users, Store, IndianRupee, BarChart3, Shield, Settings, TrendingUp, AlertTriangle, ChevronRight } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const platformData = [
  { month: 'Jan', users: 4200, revenue: 1260000 },
  { month: 'Feb', revenue: 1580000, users: 5100 },
  { month: 'Mar', revenue: 1820000, users: 6200 },
  { month: 'Apr', revenue: 2240000, users: 7800 },
  { month: 'May', revenue: 2680000, users: 9400 },
  { month: 'Jun', revenue: 3120000, users: 11200 },
  { month: 'Jul', revenue: 3640000, users: 13400 },
];

const recentUsers = [
  { name: 'Ramesh Gupta', store: 'Gupta Kirana', plan: 'Pro', status: 'active', joined: '2026-07-01', mrr: 299 },
  { name: 'Lakshmi Devi', store: 'Devi Provision', plan: 'Free', status: 'active', joined: '2026-07-03', mrr: 0 },
  { name: 'Ahmed Sheikh', store: 'Al-Noor Grocery', plan: 'Pro', status: 'trial', joined: '2026-07-05', mrr: 299 },
  { name: 'Suresh Patil', store: 'SP Store', plan: 'Enterprise', status: 'active', joined: '2026-06-28', mrr: 799 },
];

const planColors = { Free: 'neutral', Pro: 'primary', Enterprise: 'warning' } as const;
const statusColors = { active: 'success', trial: 'info', suspended: 'danger' } as const;

const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'revenue' | 'system'>('overview');

  return (
    <div className="space-y-5">
      {/* Header with "Admin" badge */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-danger text-white">
          <Shield className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            Platform Admin Dashboard
            <Badge variant="danger" className="text-2xs">Admin Only</Badge>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Smart Microshop Hub Platform Operations</p>
        </div>
      </div>

      {/* Platform KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Stores', value: '13,412', change: '+234 this week', icon: <Store className="h-5 w-5 text-primary" />, bg: 'bg-primary/10' },
          { label: 'Active Users', value: '9,841', change: '+12.4%', icon: <Users className="h-5 w-5 text-success" />, bg: 'bg-success/10' },
          { label: 'Monthly ARR', value: '₹36.4L', change: '+16.8%', icon: <IndianRupee className="h-5 w-5 text-warning" />, bg: 'bg-warning/10' },
          { label: 'Transactions', value: '2.4M', change: 'This month', icon: <BarChart3 className="h-5 w-5 text-purple-500" />, bg: 'bg-purple-100 dark:bg-purple-900/20' },
        ].map(s => (
          <Card key={s.label} variant="elevated" padding="md">
            <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>{s.icon}</div>
            <p className="text-xl font-black text-slate-800 dark:text-white">{s.value}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
            <p className="text-xs font-bold text-success mt-1">{s.change}</p>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {(['overview', 'users', 'revenue', 'system'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* Platform Growth Chart */}
          <Card variant="elevated" padding="md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Platform Growth</h3>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" />Users</div>
                <div className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-success" />Revenue</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={platformData}>
                <defs>
                  <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.1} /><stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
                <Area yAxisId="left" type="monotone" dataKey="users" stroke="#2563EB" strokeWidth={2} fill="url(#userGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {/* Plan Distribution */}
          <Card variant="elevated" padding="md">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Subscription Distribution</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { plan: 'Free', count: 8200, pct: 61, color: 'bg-slate-200 dark:bg-slate-600' },
                { plan: 'Pro', count: 4600, pct: 34, color: 'bg-primary' },
                { plan: 'Enterprise', count: 612, pct: 5, color: 'bg-warning' },
              ].map(p => (
                <div key={p.plan} className="text-center p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <div className={`h-2 ${p.color} rounded-full mb-3 mx-auto`} style={{ width: `${p.pct}%` }} />
                  <p className="text-2xl font-black text-slate-800 dark:text-white">{p.count.toLocaleString()}</p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">{p.plan} · {p.pct}%</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'users' && (
        <Card variant="elevated" padding="none">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Recent Registrations</h3>
          </div>
          <div>
            {recentUsers.map((user, i) => (
              <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-primary font-black flex-shrink-0">
                  {user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200 truncate">{user.name}</p>
                  <p className="text-xs text-slate-400 font-medium">{user.store} · Joined {new Date(user.joined).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant={planColors[user.plan as keyof typeof planColors] || 'neutral'} className="text-2xs">{user.plan}</Badge>
                  <Badge variant={statusColors[user.status as keyof typeof statusColors] || 'neutral'} className="text-2xs capitalize">{user.status}</Badge>
                  {user.mrr > 0 && <span className="text-xs font-bold text-success">₹{user.mrr}</span>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'system' && (
        <div className="space-y-4">
          {[
            { label: 'API Response Time', value: '142ms', status: 'good', threshold: '< 300ms' },
            { label: 'Database Health', value: '99.98%', status: 'good', threshold: '> 99.9%' },
            { label: 'Sync Queue', value: '18 pending', status: 'warn', threshold: '< 50 pending' },
            { label: 'Storage Used', value: '2.4TB / 5TB', status: 'good', threshold: '< 80%' },
            { label: 'Error Rate', value: '0.02%', status: 'good', threshold: '< 0.1%' },
          ].map(metric => (
            <Card key={metric.label} variant="default" padding="md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{metric.label}</p>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">Target: {metric.threshold}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className={`text-base font-black ${metric.status === 'good' ? 'text-success' : 'text-warning'}`}>{metric.value}</p>
                  <Badge variant={metric.status === 'good' ? 'success' : 'warning'} className="text-2xs">
                    {metric.status === 'good' ? 'OK' : 'Watch'}
                  </Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'revenue' && (
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Monthly Recurring Revenue (MRR)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={platformData.map(d => ({ ...d, mrr: Math.round(d.users * 80) }))}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/100000}L`} />
              <Tooltip formatter={(v: any) => [`₹${v.toLocaleString('en-IN')}`, 'MRR']} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="mrr" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
};

export default AdminDashboard;
