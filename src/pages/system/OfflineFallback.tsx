import React from 'react';
import { useNavigate } from 'react-router-dom';
import { WifiOff, RefreshCw, Database } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const OfflineFallback: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="text-center max-w-md">
        <div className="flex items-center justify-center h-24 w-24 rounded-3xl bg-slate-200 dark:bg-slate-700 mx-auto mb-6">
          <WifiOff className="h-12 w-12 text-slate-400" />
        </div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-3">You're Offline</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium mb-6">
          No internet connection detected. Smart Microshop Hub works fully offline — all your data is available locally.
        </p>
        <Card variant="elevated" padding="md" className="mb-6 text-left">
          <div className="flex items-center gap-2 mb-3">
            <Database className="h-4.5 w-4.5 text-success" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">What works offline:</p>
          </div>
          <div className="space-y-2">
            {['Create bills & invoices', 'Add & update inventory', 'Record customer credit', 'View all your data', 'Generate reports', 'All changes sync when reconnected'].map(item => (
              <div key={item} className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="h-1.5 w-1.5 rounded-full bg-success flex-shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </Card>
        <Badge variant="warning" className="mb-6 text-xs">Offline Mode Active — Data saves locally</Badge>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" icon={<RefreshCw className="h-4 w-4" />} onClick={() => window.location.reload()}>Try Reconnect</Button>
          <Button onClick={() => navigate('/dashboard')}>Continue Offline</Button>
        </div>
      </div>
    </div>
  );
};

export default OfflineFallback;
