import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, TrendingDown, TrendingUp, AlertTriangle, Package } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const valuationData = [
  { month: 'Feb', value: 180000 }, { month: 'Mar', value: 195000 }, { month: 'Apr', value: 210000 },
  { month: 'May', value: 198000 }, { month: 'Jun', value: 225000 }, { month: 'Jul', value: 240000 },
];

const topMovers = [
  { name: 'Amul Butter', sold: 320, revenue: 92800, trend: 'up' },
  { name: 'Tata Salt', sold: 290, revenue: 6960, trend: 'up' },
  { name: 'Surf Excel', sold: 180, revenue: 23040, trend: 'down' },
  { name: 'Maggi', sold: 156, revenue: 2184, trend: 'up' },
  { name: 'Pepsi 600ml', sold: 142, revenue: 5964, trend: 'down' },
];

const categoryStock = [
  { cat: 'Grocery', value: 85000, color: '#2563EB' },
  { cat: 'Dairy', value: 45000, color: '#16A34A' },
  { cat: 'Snacks', value: 32000, color: '#F59E0B' },
  { cat: 'Beverages', value: 28000, color: '#8B5CF6' },
  { cat: 'Others', value: 50000, color: '#94A3B8' },
];

const InventoryAnalytics: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/inventory')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Inventory Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Stock performance & insights</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Inventory Value', value: '₹2,40,000', icon: <Package className="h-5 w-5 text-primary" />, color: 'bg-primary/10', change: '+8%', positive: true },
          { label: 'Low Stock Items', value: '12', icon: <AlertTriangle className="h-5 w-5 text-danger" />, color: 'bg-danger/10', change: '+3', positive: false },
          { label: 'Items Sold (Month)', value: '1,842', icon: <TrendingUp className="h-5 w-5 text-success" />, color: 'bg-success/10', change: '+12%', positive: true },
          { label: 'Dead Stock Items', value: '8', icon: <TrendingDown className="h-5 w-5 text-warning" />, color: 'bg-warning/10', change: '-2', positive: true },
        ].map(s => (
          <Card key={s.label} variant="elevated" padding="md" className="hover:scale-[1.02] transition-transform">
            <div className="flex items-center justify-between mb-3">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${s.color}`}>{s.icon}</div>
              <span className={`text-xs font-bold ${s.positive ? 'text-success' : 'text-danger'}`}>{s.change}</span>
            </div>
            <p className="text-xl font-black text-slate-800 dark:text-white">{s.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Valuation Trend */}
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Inventory Valuation Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={valuationData}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
              <Tooltip formatter={(v: any) => [`₹${v.toLocaleString('en-IN')}`, 'Value']} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
              <Line type="monotone" dataKey="value" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4, fill: '#2563EB' }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Category Stock Value */}
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Stock Value by Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={categoryStock} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
              <YAxis dataKey="cat" type="category" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={60} />
              <Tooltip formatter={(v: any) => [`₹${v.toLocaleString('en-IN')}`, 'Value']} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {categoryStock.map((c, i) => <Cell key={i} fill={c.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Top Moving Products */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Top Moving Products (This Month)</h3>
        <div className="space-y-3">
          {topMovers.map((p, i) => (
            <div key={p.name} className="flex items-center gap-4">
              <span className="text-xs font-black text-slate-400 w-5">{i + 1}</span>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{p.name}</span>
                  <div className="flex items-center gap-2">
                    {p.trend === 'up' ? <TrendingUp className="h-3.5 w-3.5 text-success" /> : <TrendingDown className="h-3.5 w-3.5 text-danger" />}
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{p.sold} units · ₹{(p.revenue/1000).toFixed(0)}k</span>
                  </div>
                </div>
                <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: `${(p.sold / 320) * 100}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default InventoryAnalytics;
