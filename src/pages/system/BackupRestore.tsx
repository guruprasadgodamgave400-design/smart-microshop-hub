import React from 'react';
import { Database, Upload, Download, Shield, Clock, Check, AlertTriangle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const backups = [
  { date: '2026-07-06T06:00:00', type: 'Auto', size: '2.4 MB', status: 'success', records: 8420 },
  { date: '2026-07-05T06:00:00', type: 'Auto', size: '2.3 MB', status: 'success', records: 8380 },
  { date: '2026-07-04T14:30:00', type: 'Manual', size: '2.2 MB', status: 'success', records: 8312 },
  { date: '2026-07-03T06:00:00', type: 'Auto', size: '2.1 MB', status: 'failed', records: 0 },
];

const BackupRestore: React.FC = () => {
  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">Backup & Restore</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Protect your shop data with regular backups</p>
      </div>

      {/* Backup Status */}
      <Card variant="elevated" padding="md" className="border-success/20 bg-success/5">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-success/20 flex items-center justify-center flex-shrink-0">
            <Shield className="h-5.5 w-5.5 text-success" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Last Backup: Today 6:00 AM</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">2.4 MB · 8,420 records · Cloud synced ✓</p>
          </div>
          <Badge variant="success" className="ml-auto text-xs">Protected</Badge>
        </div>
      </Card>

      {/* Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Card variant="interactive" padding="md" className="flex flex-col items-center text-center gap-3">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Upload className="h-7 w-7 text-primary" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">Backup Now</p>
            <p className="text-xs text-slate-400 font-medium">Create manual backup immediately</p>
          </div>
          <Button size="sm" fullWidth>Create Backup</Button>
        </Card>
        <Card variant="interactive" padding="md" className="flex flex-col items-center text-center gap-3">
          <div className="h-14 w-14 rounded-2xl bg-warning/10 flex items-center justify-center">
            <Download className="h-7 w-7 text-warning" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">Restore Data</p>
            <p className="text-xs text-slate-400 font-medium">Restore from a previous backup</p>
          </div>
          <Button size="sm" variant="outline" fullWidth>Choose Backup</Button>
        </Card>
      </div>

      {/* Auto Backup Settings */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Auto Backup Settings</h3>
        <div className="space-y-3">
          {[
            { label: 'Daily Auto Backup', desc: 'Every morning at 6:00 AM', active: true },
            { label: 'Export to Google Drive', desc: 'Also save backup to your Google Drive', active: false },
            { label: 'Keep 30-day history', desc: 'Retain backups for the last 30 days', active: true },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{s.label}</p>
                <p className="text-xs text-slate-400 font-medium">{s.desc}</p>
              </div>
              <button type="button" className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${s.active ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${s.active ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Backup History */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Backup History</h3>
        <div className="space-y-3">
          {backups.map((b, i) => (
            <div key={i} className="flex items-center gap-4 py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${b.status === 'success' ? 'bg-success/10' : 'bg-danger/10'}`}>
                {b.status === 'success' ? <Check className="h-4 w-4 text-success" /> : <AlertTriangle className="h-4 w-4 text-danger" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{b.type} Backup</p>
                  {b.status === 'failed' && <Badge variant="danger" className="text-2xs">Failed</Badge>}
                </div>
                <p className="text-xs text-slate-400 font-medium">
                  {new Date(b.date).toLocaleString('en-IN')} · {b.size} · {b.records.toLocaleString()} records
                </p>
              </div>
              {b.status === 'success' && (
                <Button size="sm" variant="ghost" icon={<Download className="h-3.5 w-3.5" />} />
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default BackupRestore;
