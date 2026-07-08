import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        <button onClick={() => navigate('/login')} className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Login
        </button>
        <Card variant="elevated" padding="lg">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Reset Password</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">Enter your registered mobile number to reset access</p>
          <div className="space-y-4">
            <Input label="Mobile Number" type="tel" placeholder="9876543210" />
            <Button fullWidth size="lg" onClick={() => navigate('/otp', { state: { phone: '9999999999', requestId: 'reset_123' } })}>Send Reset OTP</Button>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ForgotPassword;
