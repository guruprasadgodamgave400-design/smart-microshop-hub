import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Home } from 'lucide-react';
import { Button } from '../../components/ui/Button';

const ServerError: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-danger/20 mb-4">500</div>
        <h1 className="text-3xl font-black text-slate-800 dark:text-white mb-3">Something went wrong</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium mb-8">A server error occurred. Don't worry — your data is safe and the app still works offline.</p>
        <div className="flex gap-3 justify-center">
          <Button variant="outline" icon={<RefreshCw className="h-4 w-4" />} onClick={() => window.location.reload()}>Try Again</Button>
          <Button icon={<Home className="h-4 w-4" />} onClick={() => navigate('/dashboard')}>Dashboard</Button>
        </div>
      </div>
    </div>
  );
};

export default ServerError;
