import React, { useState } from 'react';
import { Star, Gift, Users, TrendingUp, Plus, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

const tiers = [
  { name: 'Bronze', threshold: 0, color: '#CD7F32', bg: 'bg-orange-100 dark:bg-orange-900/20', customers: 34, perks: ['1 point per ₹10', 'Birthday discount 5%'] },
  { name: 'Silver', threshold: 1000, color: '#C0C0C0', bg: 'bg-slate-100 dark:bg-slate-700', customers: 28, perks: ['1.5 points per ₹10', 'Birthday discount 10%', 'Free delivery on orders ₹500+'] },
  { name: 'Gold', threshold: 5000, color: '#FFD700', bg: 'bg-yellow-100 dark:bg-yellow-900/20', customers: 8, perks: ['2 points per ₹10', 'Birthday discount 15%', 'Free delivery', 'Priority service', 'Exclusive offers'] },
];

const pointsData = [
  { month: 'Feb', issued: 8200, redeemed: 1400 },
  { month: 'Mar', issued: 9600, redeemed: 2100 },
  { month: 'Apr', issued: 11200, redeemed: 1800 },
  { month: 'May', issued: 10800, redeemed: 2400 },
  { month: 'Jun', issued: 13400, redeemed: 3200 },
  { month: 'Jul', issued: 12600, redeemed: 2800 },
];

const topLoyalCustomers = [
  { name: 'Meena Joshi', points: 18400, tier: 'gold', spent: '₹1.98L' },
  { name: 'Ramesh Kumar', points: 1840, tier: 'gold', spent: '₹1.45L' },
  { name: 'Ahmed Sheikh', points: 920, tier: 'silver', spent: '₹62k' },
  { name: 'Priya Sharma', points: 840, tier: 'silver', spent: '₹89k' },
];

const LoyaltyProgram: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tiers' | 'customers' | 'campaigns'>('overview');

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" /> Loyalty Program
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Reward your best customers and build retention</p>
        </div>
        <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />}>Create Campaign</Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Members', value: '70', icon: <Users className="h-5 w-5 text-primary" />, bg: 'bg-primary/10' },
          { label: 'Points Issued (Mo)', value: '12,600', icon: <Star className="h-5 w-5 text-yellow-500" />, bg: 'bg-yellow-100 dark:bg-yellow-900/20' },
          { label: 'Points Redeemed', value: '2,800', icon: <Gift className="h-5 w-5 text-success" />, bg: 'bg-success/10' },
          { label: 'Retention Rate', value: '78%', icon: <TrendingUp className="h-5 w-5 text-purple-500" />, bg: 'bg-purple-100 dark:bg-purple-900/20' },
        ].map(s => (
          <Card key={s.label} variant="elevated" padding="md">
            <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>{s.icon}</div>
            <p className="text-xl font-black text-slate-800 dark:text-white">{s.value}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {(['overview', 'tiers', 'customers', 'campaigns'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Points Trend (Issued vs Redeemed)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={pointsData}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="issued" fill="#F59E0B" radius={[4, 4, 0, 0]} name="Issued" />
              <Bar dataKey="redeemed" fill="#16A34A" radius={[4, 4, 0, 0]} name="Redeemed" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {activeTab === 'tiers' && (
        <div className="space-y-4">
          {tiers.map(tier => (
            <Card key={tier.name} variant="elevated" padding="md">
              <div className="flex items-start gap-4">
                <div className={`h-12 w-12 rounded-xl ${tier.bg} flex items-center justify-center flex-shrink-0`}>
                  <Star className="h-6 w-6" style={{ color: tier.color }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-base font-black text-slate-800 dark:text-white" style={{ color: tier.color }}>{tier.name}</h3>
                    <Badge variant="neutral" className="text-2xs">{tier.customers} members</Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-3">
                    Minimum {tier.threshold.toLocaleString()} points to unlock
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {tier.perks.map(perk => (
                      <span key={perk} className="text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2.5 py-1 rounded-lg">
                        {perk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'customers' && (
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">Top Loyal Customers</h3>
          <div className="space-y-3">
            {topLoyalCustomers.map((c, i) => (
              <div key={i} className="flex items-center gap-4 py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
                <span className="text-xs font-black text-slate-400 w-5">{i + 1}</span>
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                  {c.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{c.name}</p>
                  <p className="text-xs text-slate-400 font-medium">Total spent: {c.spent}</p>
                </div>
                <div className="text-right">
                  <p className="text-base font-black text-yellow-600">{c.points.toLocaleString()}</p>
                  <Badge variant={c.tier === 'gold' ? 'warning' : 'neutral'} className="text-2xs capitalize">{c.tier}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {activeTab === 'campaigns' && (
        <Card variant="elevated" padding="md" className="flex flex-col items-center py-14 text-center">
          <Gift className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-4" />
          <h3 className="text-base font-bold text-slate-600 dark:text-slate-300 mb-2">No Campaigns Yet</h3>
          <p className="text-sm text-slate-400 font-medium mb-4">Create a targeted campaign to reward specific customer segments</p>
          <Button icon={<Plus className="h-4 w-4" />}>Create Campaign</Button>
        </Card>
      )}
    </div>
  );
};

export default LoyaltyProgram;
