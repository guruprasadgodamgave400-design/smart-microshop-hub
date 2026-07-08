import React, { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, TrendingDown, Package, Users, ShoppingCart, IndianRupee,
  AlertTriangle, Clock, Plus, RefreshCw, BarChart3, Zap, Target, Wifi, WifiOff, Star
} from 'lucide-react';
import { AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, XAxis, Tooltip } from 'recharts';
import { useAuthStore } from '../../store/useAuthStore';
import { useAppStore } from '../../store/useAppStore';
import { useInventoryStore } from '../../store/useInventoryStore';
import { useOrderStore } from '../../store/useOrderStore';
import { useCustomerStore } from '../../store/useCustomerStore';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

// --- Mock data for dashboard widgets ---
const salesData = [
  { day: 'Mon', sales: 12400, profit: 2800 },
  { day: 'Tue', sales: 9800, profit: 2100 },
  { day: 'Wed', sales: 15600, profit: 3500 },
  { day: 'Thu', sales: 11200, profit: 2450 },
  { day: 'Fri', sales: 18900, profit: 4200 },
  { day: 'Sat', sales: 22100, profit: 5100 },
  { day: 'Sun', sales: 16400, profit: 3800 },
];

const categoryData = [
  { name: 'Grocery', value: 42, color: '#2563EB' },
  { name: 'Dairy', value: 18, color: '#16A34A' },
  { name: 'Snacks', value: 14, color: '#F59E0B' },
  { name: 'Beverages', value: 11, color: '#8B5CF6' },
  { name: 'Others', value: 15, color: '#94A3B8' },
];

const recentActivities = [
  { time: '10 min ago', desc: 'Invoice #INV-4521 created', amount: '₹2,340', type: 'success' },
  { time: '25 min ago', desc: 'Ramesh paid ₹500 credit', amount: '+₹500', type: 'success' },
  { time: '1 hr ago', desc: 'Low stock alert: Surf Excel 1kg', amount: '3 left', type: 'warning' },
  { time: '2 hr ago', desc: 'Order #ORD-1289 delivered', amount: '₹890', type: 'info' },
  { time: '3 hr ago', desc: 'Vendor payment due: Amul', amount: '₹12,000', type: 'danger' },
];

interface KPICardProps {
  title: string;
  value: string;
  change: string;
  positive: boolean;
  icon: React.ReactNode;
  color: string;
  subValue?: string;
}

const KPICard: React.FC<KPICardProps> = ({ title, value, change, positive, icon, color, subValue }) => (
  <Card variant="elevated" padding="md" className="hover:scale-[1.02] transition-transform duration-200 cursor-default">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">{title}</p>
        <p className="text-2xl font-black text-slate-800 dark:text-white">{value}</p>
        {subValue && <p className="text-xs text-slate-400 dark:text-slate-500 font-medium mt-0.5">{subValue}</p>}
      </div>
      <div className={`flex items-center justify-center h-11 w-11 rounded-xl ${color}`}>
        {icon}
      </div>
    </div>
    <div className={`flex items-center gap-1 mt-3 text-xs font-bold ${positive ? 'text-success' : 'text-danger'}`}>
      {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
      {change} vs yesterday
    </div>
  </Card>
);

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, store } = useAuthStore();
  const { isOnline, isSyncing, pendingSyncCount } = useAppStore();
  const { products, loadProducts } = useInventoryStore();
  const { orders, loadOrders } = useOrderStore();
  const { customers, loadCustomers } = useCustomerStore();

  // Load live data on mount
  useEffect(() => {
    if (store?.id) {
      loadProducts(store.id);
      loadOrders(store.id);
      loadCustomers(store.id);
    }
  }, [store?.id]);

  const greeting = useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  // ── Live KPI computations ──────────────────────────────────────────────────
  const todayStr = new Date().toISOString().substring(0, 10);

  const todaysOrders = useMemo(
    () => orders.filter(o => o.createdAt.startsWith(todayStr)),
    [orders, todayStr]
  );
  const todaysSales = useMemo(
    () => todaysOrders.filter(o => o.paymentStatus === 'paid').reduce((a, o) => a + o.totalAmount, 0),
    [todaysOrders]
  );
  const todayCash = useMemo(
    () => todaysOrders.filter(o => o.paymentMethod === 'cash' && o.paymentStatus === 'paid').reduce((a, o) => a + o.totalAmount, 0),
    [todaysOrders]
  );
  const todayCredit = useMemo(
    () => todaysOrders.filter(o => o.paymentMethod === 'credit').reduce((a, o) => a + o.totalAmount, 0),
    [todaysOrders]
  );
  const totalPendingCredit = useMemo(
    () => customers.reduce((a, c) => a + c.outstandingAmount, 0),
    [customers]
  );
  const customersWithCredit = useMemo(
    () => customers.filter(c => c.outstandingAmount > 0).length,
    [customers]
  );
  const inventoryValue = useMemo(
    () => products.reduce((a, p) => a + p.currentStock * p.purchasePrice, 0),
    [products]
  );
  const lowStockCount = useMemo(
    () => products.filter(p => p.currentStock <= (p.minStock || 5) && p.isActive).length,
    [products]
  );
  const overdueCount = useMemo(
    () => customers.filter(c => c.outstandingAmount > c.creditLimit).length,
    [customers]
  );

  // Business Health Score computed from live data
  const healthScore = useMemo(() => {
    let score = 70; // base
    if (products.length > 0) score += 5;
    if (lowStockCount === 0) score += 5;
    else if (lowStockCount < 5) score += 2;
    if (overdueCount === 0) score += 10;
    else if (overdueCount < 3) score += 4;
    if (todaysSales > 0) score += 10;
    return Math.min(score, 100);
  }, [products.length, lowStockCount, overdueCount, todaysSales]);
  const healthColor = healthScore >= 80 ? '#16A34A' : healthScore >= 60 ? '#F59E0B' : '#DC2626';

  const quickActions = [
    { label: 'New Sale', icon: <Plus className="h-4 w-4" />, path: '/billing/new', color: 'bg-primary text-white' },
    { label: 'Add Product', icon: <Package className="h-4 w-4" />, path: '/inventory/add', color: 'bg-success text-white' },
    { label: 'Add Customer', icon: <Users className="h-4 w-4" />, path: '/customers', color: 'bg-purple-500 text-white' },
    { label: 'AI Advisor', icon: <Zap className="h-4 w-4" />, path: '/ai/advisor', color: 'bg-orange-500 text-white' },
    { label: 'Scan Receipt', icon: <BarChart3 className="h-4 w-4" />, path: '/inventory/ocr', color: 'bg-slate-700 text-white' },
    { label: 'Sync Now', icon: <RefreshCw className="h-4 w-4" />, path: '/sync', color: 'bg-blue-400 text-white' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">
            {greeting}, {user?.name?.split(' ')[0] || 'Owner'}! 👋
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
            {store?.name} · {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Sync Status */}
        <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-bold ${
          isOnline
            ? 'bg-success/5 border-success/20 text-success'
            : 'bg-danger/5 border-danger/20 text-danger'
        }`}>
          {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
          {isOnline ? (isSyncing ? 'Syncing...' : 'All data synced') : 'Offline Mode'}
          {pendingSyncCount > 0 && (
            <Badge variant="warning" className="text-2xs">{pendingSyncCount} pending</Badge>
          )}
        </div>
      </div>

      {/* KPI Cards Row — live data */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Today's Sales"
          value={todaysSales > 0 ? `₹${(todaysSales / 1000).toFixed(1)}k` : `₹${todaysSales}`}
          change={todaysOrders.length > 0 ? 'Live' : 'No sales yet'}
          positive={todaysSales > 0}
          icon={<IndianRupee className="h-5 w-5 text-primary" />}
          color="bg-primary/10"
        />
        <KPICard
          title="Cash Sales"
          value={`₹${todayCash.toLocaleString('en-IN')}`}
          change={todayCredit > 0 ? `Credit: ₹${todayCredit.toLocaleString('en-IN')}` : 'All cash'}
          positive
          icon={<TrendingUp className="h-5 w-5 text-success" />}
          color="bg-success/10"
          subValue={todayCredit > 0 ? `Credit: ₹${todayCredit.toLocaleString('en-IN')}` : undefined}
        />
        <KPICard
          title="Pending Credit"
          value={`₹${(totalPendingCredit / 1000).toFixed(1)}k`}
          change={`${customersWithCredit} customers`}
          positive={false}
          icon={<AlertTriangle className="h-5 w-5 text-warning" />}
          color="bg-warning/10"
          subValue={`${customersWithCredit} customers`}
        />
        <KPICard
          title="Today's Orders"
          value={todaysOrders.length.toString()}
          change={orders.length > 0 ? `${orders.length} total` : 'No orders yet'}
          positive={todaysOrders.length > 0}
          icon={<ShoppingCart className="h-5 w-5 text-purple-500" />}
          color="bg-purple-100 dark:bg-purple-900/30"
        />
      </div>

      {/* Charts + Widgets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend Chart — spans 2 cols */}
        <Card variant="elevated" padding="md" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Weekly Sales Trend</h3>
              <p className="text-xs text-slate-400 font-medium">Revenue & Profit this week</p>
            </div>
            <Badge variant="success">This Week</Badge>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={salesData}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: 8 }} />
              <Area type="monotone" dataKey="sales" stroke="#2563EB" fill="#2563EB" fillOpacity={0.1} />
              <Area type="monotone" dataKey="profit" stroke="#16A34A" fill="#16A34A" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </Card>


        {/* Category Breakdown Donut */}
        <Card variant="elevated" padding="md">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Sales by Category</h3>
            <p className="text-xs text-slate-400 font-medium">Today's breakdown</p>
          </div>
          <ResponsiveContainer width="100%" height={150}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={2}>
                {categoryData.map((c, i) => <Cell key={i} fill={c.color} />)}
              </Pie>
              <Tooltip formatter={(v: any) => [`${v}%`, '']} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {categoryData.map((c) => (
              <div key={c.name} className="flex items-center justify-between text-xs font-medium">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                  <span className="text-slate-600 dark:text-slate-300">{c.name}</span>
                </div>
                <span className="font-bold text-slate-700 dark:text-slate-200">{c.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Secondary Row: Business Health + Quick Actions + Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Business Health Score */}
        <Card variant="elevated" padding="md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Business Health</h3>
            <Target className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <div className="flex flex-col items-center py-4">
            <div className="relative flex items-center justify-center h-28 w-28 mb-4">
              <svg viewBox="0 0 100 100" className="h-28 w-28 -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="10" className="dark:stroke-slate-700" />
                <circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke={healthColor} strokeWidth="10"
                  strokeDasharray={`${(healthScore / 100) * 251.2} 251.2`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-black" style={{ color: healthColor }}>{healthScore}</span>
                <span className="text-2xs font-bold text-slate-400">/100</span>
              </div>
            </div>
            <Badge variant={healthScore >= 80 ? 'success' : healthScore >= 60 ? 'warning' : 'danger'}>
              {healthScore >= 80 ? 'Excellent' : healthScore >= 60 ? 'Good — Keep Improving' : 'Needs Attention'}
            </Badge>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-3 text-center">
              Based on sales, credit, inventory health & expenses
            </p>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card variant="elevated" padding="md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Quick Actions</h3>
            <Zap className="h-4.5 w-4.5 text-warning" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {quickActions.map((a) => (
              <button
                key={a.label}
                onClick={() => navigate(a.path)}
                className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all duration-200 text-center group"
              >
                <div className={`flex items-center justify-center h-10 w-10 rounded-xl ${a.color} shadow-sm group-hover:scale-110 transition-transform duration-200`}>
                  {a.icon}
                </div>
                <span className="text-2xs font-bold text-slate-600 dark:text-slate-300 leading-tight">{a.label}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        <Card variant="elevated" padding="md">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Recent Activity</h3>
            <Clock className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <div className="space-y-3.5">
            {recentActivities.map((activity, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className={`h-2 w-2 rounded-full mt-1.5 flex-shrink-0 ${
                  activity.type === 'success' ? 'bg-success' :
                  activity.type === 'warning' ? 'bg-warning' :
                  activity.type === 'danger' ? 'bg-danger' : 'bg-primary'
                }`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{activity.desc}</p>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-2xs text-slate-400 font-medium">{activity.time}</span>
                    <span className={`text-2xs font-bold ${activity.type === 'success' ? 'text-success' : activity.type === 'danger' ? 'text-danger' : 'text-warning'}`}>
                      {activity.amount}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Button variant="ghost" size="sm" className="w-full mt-4 text-xs" onClick={() => navigate('/activity-logs')}>
            View All Activity
          </Button>
        </Card>
      </div>

      {/* Alerts Row — live counts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Low Stock Items', value: lowStockCount.toString(), icon: <Package className="h-4 w-4" />, color: 'text-danger', bg: 'bg-danger/5 border-danger/20', path: '/inventory' },
          { label: 'Total Products',  value: products.length.toString(), icon: <Clock className="h-4 w-4" />, color: 'text-warning', bg: 'bg-warning/5 border-warning/20', path: '/inventory' },
          { label: 'Credit Overdue',  value: overdueCount.toString(), icon: <AlertTriangle className="h-4 w-4" />, color: 'text-danger', bg: 'bg-danger/5 border-danger/20', path: '/customers' },
          { label: 'Total Customers', value: customers.length.toString(), icon: <Star className="h-4 w-4" />, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-800/30', path: '/customers' },
        ].map(alert => (
          <button
            key={alert.label}
            onClick={() => navigate(alert.path)}
            className={`flex items-center gap-3 p-4 rounded-xl border ${alert.bg} text-left hover:scale-[1.02] transition-all duration-200`}
          >
            <div className={`${alert.color} flex-shrink-0`}>{alert.icon}</div>
            <div>
              <p className={`text-lg font-black ${alert.color}`}>{alert.value}</p>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{alert.label}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Secondary Financial Stats — live where available */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Inventory Value', value: inventoryValue > 0 ? `₹${(inventoryValue / 1000).toFixed(1)}k` : '—', sub: `${products.length} products`, positive: true, change: products.length > 0 ? 'Live' : 'No data' },
          { label: "Today's Profit",  value: todaysSales > 0 ? `₹${Math.round(todaysSales * 0.18).toLocaleString('en-IN')}` : '—', sub: todaysSales > 0 ? '~18% margin' : 'No sales', positive: todaysSales > 0, change: todaysSales > 0 ? 'Estimated' : '—' },
          { label: 'Customers',        value: customers.length.toString(), sub: `${customersWithCredit} with credit`, positive: customers.length > 0, change: customers.length > 0 ? 'Live' : 'No data' },
          { label: 'Total Orders',     value: orders.length.toString(), sub: `${todaysOrders.length} today`, positive: orders.length > 0, change: orders.length > 0 ? 'Live' : 'No data' },
        ].map(stat => (
          <Card key={stat.label} variant="default" padding="sm" className="hover:shadow-md transition-shadow">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{stat.label}</p>
            <p className="text-xl font-black text-slate-800 dark:text-white mt-1">{stat.value}</p>
            <p className="text-xs text-slate-400 font-medium">{stat.sub}</p>
            <div className={`flex items-center gap-1 mt-2 text-xs font-bold ${stat.positive ? 'text-success' : 'text-danger'}`}>
              {stat.positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {stat.change}
            </div>
          </Card>
        ))}
      </div>

      {/* AI Nudge Banner */}
      <Card variant="glass" padding="md" className="border-primary/20 bg-primary/5 dark:bg-primary/10 cursor-pointer hover:border-primary/40 transition-all" onClick={() => navigate('/ai/advisor')}>
        <div className="flex items-center gap-4">
          <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary text-white shadow-lg shadow-primary/30 flex-shrink-0">
            <Zap className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-sm font-bold text-primary">AI Business Advisor</p>
              <Badge variant="primary" className="text-2xs">New Insight</Badge>
            </div>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              📈 Your Friday sales are 38% higher. Stock up on Dairy & Snacks by Thursday for maximum profit.
            </p>
          </div>
          <Button size="sm" variant="primary" onClick={() => navigate('/ai/advisor')}>
            View Insight
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
