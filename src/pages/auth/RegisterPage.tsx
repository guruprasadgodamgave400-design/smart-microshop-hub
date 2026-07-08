import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Store } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

// Registration redirects to login + OTP flow (same mechanism)
const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-primary text-white shadow-xl shadow-primary/30 mb-4">
            <Store className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">Create Your Free Shop</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">Get started in less than 2 minutes</p>
        </div>

        <Card variant="elevated" padding="lg">
          <div className="space-y-4">
            <div className="bg-success/5 border border-success/20 rounded-xl p-4">
              <p className="text-sm font-bold text-success mb-2">✅ What you get for FREE:</p>
              <ul className="text-sm text-slate-600 dark:text-slate-300 space-y-1 font-medium">
                <li>• 500 products & unlimited customers</li>
                <li>• Offline-first — works without internet</li>
                <li>• GST billing & digital receipts</li>
                <li>• Customer credit management (Khata)</li>
                <li>• 8 Indian language support</li>
              </ul>
            </div>

            <Button fullWidth size="lg" onClick={() => navigate('/login')}>
              Continue with Mobile Number
            </Button>

            <p className="text-center text-xs text-slate-400 dark:text-slate-500 font-medium">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;
