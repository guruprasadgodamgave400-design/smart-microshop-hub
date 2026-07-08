import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Phone, Store, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { sendOtp, isLoading, error, clearError } = useAuthStore();
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const validatePhone = (val: string) => {
    if (!val || val.length < 10) return 'Enter a valid 10-digit phone number';
    return '';
  };

  const handleSendOtp = async () => {
    clearError();
    const err = validatePhone(phone);
    if (err) return setPhoneError(err);
    setPhoneError('');
    try {
      const requestId = await sendOtp(phone);
      navigate('/otp', { state: { phone, requestId } });
    } catch {
      // error shown from store
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 h-80 w-80 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-success/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-primary text-white shadow-xl shadow-primary/30 mb-4">
            <Store className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">Smart Microshop Hub</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-medium">Digital Kirana Store Management</p>
        </div>

        <Card variant="elevated" padding="lg">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Welcome back!</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-7 font-medium">
            Enter your mobile number to get a login OTP
          </p>

          {error && (
            <div className="bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-sm text-danger font-semibold mb-5">
              {error}
            </div>
          )}

          <div className="space-y-5">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-bold z-10">+91</span>
              <Input
                label="Mobile Number"
                type="tel"
                placeholder="9876543210"
                value={phone}
                maxLength={10}
                onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setPhoneError(''); }}
                onKeyDown={e => e.key === 'Enter' && handleSendOtp()}
                error={phoneError}
                className="pl-14"
                icon={<Phone className="h-4 w-4" />}
              />
            </div>

            <Button
              fullWidth
              size="lg"
              loading={isLoading}
              onClick={handleSendOtp}
              icon={<ArrowRight className="h-4 w-4" />}
            >
              Send OTP
            </Button>
          </div>

          <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400 font-medium">
            <p>
              New here?{' '}
              <Link to="/register" className="text-primary font-bold hover:underline">
                Create your free shop
              </Link>
            </p>
            <p className="mt-2">
              <Link to="/forgot-password" className="text-primary font-bold hover:underline">
                Forgot Password?
              </Link>
            </p>
          </div>
        </Card>

        {/* Demo hint */}
        <div className="mt-4 bg-warning/10 border border-warning/20 rounded-xl px-4 py-3 text-xs text-warning-dark font-semibold text-center">
          💡 Demo: Use any number + OTP <strong>123456</strong>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
