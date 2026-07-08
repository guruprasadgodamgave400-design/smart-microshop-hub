import React, { useState } from 'react';
import { FileText, Download, Share2, Clock, ChevronRight, Filter } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const reportTypes = [
  { id: 'sales', name: 'Sales Report', icon: '📈', desc: 'Daily, weekly, monthly sales summary', frequency: 'Daily', lastGenerated: 'Today 08:00 AM', size: '284 KB' },
  { id: 'gst', name: 'GST Report', icon: '📋', desc: 'GST summary for filing — GSTR-1, GSTR-3B', frequency: 'Monthly', lastGenerated: '01 Jul 2026', size: '142 KB' },
  { id: 'inventory', name: 'Inventory Report', icon: '📦', desc: 'Stock valuation, movements, low-stock items', frequency: 'Weekly', lastGenerated: 'Yesterday', size: '512 KB' },
  { id: 'profit_loss', name: 'Profit & Loss', icon: '💰', desc: 'Income vs expenses P&L statement', frequency: 'Monthly', lastGenerated: '01 Jul 2026', size: '98 KB' },
  { id: 'customer', name: 'Customer Report', icon: '👥', desc: 'Credit outstanding, loyalty, top customers', frequency: 'Weekly', lastGenerated: '30 Jun 2026', size: '234 KB' },
  { id: 'vendor', name: 'Vendor Report', icon: '🏭', desc: 'Purchase history, payment summary', frequency: 'Monthly', lastGenerated: '01 Jul 2026', size: '176 KB' },
  { id: 'expense', name: 'Expense Report', icon: '💸', desc: 'Category-wise expense breakdown', frequency: 'Monthly', lastGenerated: '01 Jul 2026', size: '88 KB' },
  { id: 'tax', name: 'Tax Computation', icon: '🧮', desc: 'Annual tax computation summary', frequency: 'Yearly', lastGenerated: '31 Mar 2026', size: '320 KB' },
];

const scheduledReports = [
  { name: 'Daily Sales Summary', nextRun: 'Tomorrow 08:00', email: 'store@example.com' },
  { name: 'Monthly GST', nextRun: '01 Aug 2026', email: 'ca@example.com' },
];

const ReportsCenter: React.FC = () => {
  const [generating, setGenerating] = useState<string | null>(null);

  const handleGenerate = async (id: string) => {
    setGenerating(id);
    await new Promise(r => setTimeout(r, 1200));
    setGenerating(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Reports Center</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Generate, schedule, and download business reports</p>
        </div>
        <Button size="sm" variant="outline" icon={<Filter className="h-3.5 w-3.5" />}>Custom Report</Button>
      </div>

      {/* Date Range Picker */}
      <Card variant="default" padding="sm">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Date Range:</span>
          {['Today', 'This Week', 'This Month', 'This Quarter', 'Custom'].map(r => (
            <button key={r} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${r === 'This Month' ? 'bg-primary border-primary text-white' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary/30'}`}>
              {r}
            </button>
          ))}
        </div>
      </Card>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {reportTypes.map(report => (
          <Card key={report.id} variant="elevated" padding="md" className="hover:border-primary/20 transition-all">
            <div className="flex items-start gap-3 mb-4">
              <span className="text-2xl flex-shrink-0">{report.icon}</span>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-800 dark:text-white">{report.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{report.desc}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mb-4 text-xs text-slate-400 font-medium">
              <Clock className="h-3.5 w-3.5" />
              <span>Last: {report.lastGenerated}</span>
              <Badge variant="neutral" className="ml-auto text-2xs">{report.frequency}</Badge>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm" fullWidth variant="primary"
                loading={generating === report.id}
                onClick={() => handleGenerate(report.id)}
              >
                Generate
              </Button>
              <Button size="sm" variant="outline" icon={<Download className="h-3.5 w-3.5" />} />
              <Button size="sm" variant="outline" icon={<Share2 className="h-3.5 w-3.5" />} />
            </div>
          </Card>
        ))}
      </div>

      {/* Scheduled Reports */}
      <Card variant="elevated" padding="md">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white">Scheduled Auto-Reports</h3>
          <Button size="sm" variant="outline">Add Schedule</Button>
        </div>
        <div className="space-y-3">
          {scheduledReports.map((r, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors">
              <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <FileText className="h-4.5 w-4.5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{r.name}</p>
                <p className="text-xs text-slate-400 font-medium">Next: {r.nextRun} → {r.email}</p>
              </div>
              <Button size="sm" variant="ghost" icon={<ChevronRight className="h-4 w-4" />} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default ReportsCenter;
