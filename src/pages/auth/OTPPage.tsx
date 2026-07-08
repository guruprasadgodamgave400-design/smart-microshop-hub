import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const OTPPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { phone, requestId } = (location.state || {}) as { phone: string; requestId: string };
  const { verifyOtp, sendOtp, isLoading, error, clearError, store } = useAuthStore();

  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!phone) navigate('/login');
    inputRefs.current[0]?.focus();
  }, [phone, navigate]);

  useEffect(() => {
    if (countdown <= 0) { setCanResend(true); return; }
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleInput = (i: number, val: string) => {
    clearError();
    const digit = val.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[i] = digit;
    setOtp(newOtp);
    if (digit && i < 5) {
      inputRefs.current[i + 1]?.focus();
    }
    // Auto-submit if all 6 filled
    if (newOtp.every(d => d !== '') && digit) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (i: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) {
      inputRefs.current[i - 1]?.focus();
    }
  };

  const handleVerify = async (code?: string) => {
    const finalOtp = code || otp.join('');
    if (finalOtp.length !== 6) return;
    clearError();
    try {
      await verifyOtp(phone, finalOtp, requestId);
      if (store?.onboardingComplete) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    } catch {
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
  };

  const handleResend = async () => {
    if (!canResend) return;
    clearError();
    setCanResend(false);
    setCountdown(30);
    await sendOtp(phone);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        <button
          onClick={() => navigate('/login')}
          className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-primary mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Login
        </button>

        <Card variant="elevated" padding="lg">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center h-16 w-16 rounded-2xl bg-primary/10 text-primary mx-auto mb-4">
              <span className="text-2xl">📱</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Enter OTP</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              We sent a 6-digit code to <strong className="text-slate-700 dark:text-slate-200">+91 {phone}</strong>
            </p>
          </div>

          {error && (
            <div className="bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-sm text-danger font-semibold mb-6 text-center">
              {error}
            </div>
          )}

          {/* OTP Input Grid */}
          <div className="flex gap-3 justify-center mb-8">
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={el => { inputRefs.current[i] = el; }}
                type="tel"
                maxLength={1}
                value={digit}
                onChange={e => handleInput(i, e.target.value)}
                onKeyDown={e => handleKeyDown(i, e)}
                className={`h-14 w-11 text-center text-xl font-black rounded-xl border-2 bg-white dark:bg-slate-900 dark:text-white transition-all duration-200 focus:outline-none ${
                  digit
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-slate-200 dark:border-slate-700 text-slate-900'
                } focus:border-primary focus:ring-4 focus:ring-primary/10`}
              />
            ))}
          </div>

          <Button
            fullWidth
            size="lg"
            loading={isLoading}
            onClick={() => handleVerify()}
            disabled={otp.some(d => !d)}
          >
            Verify & Login
          </Button>

          {/* Resend */}
          <div className="mt-5 text-center text-sm font-medium">
            {canResend ? (
              <button
                onClick={handleResend}
                className="flex items-center justify-center gap-1.5 mx-auto text-primary font-bold hover:underline"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Resend OTP
              </button>
            ) : (
              <p className="text-slate-400">
                Resend OTP in <strong className="text-slate-600 dark:text-slate-300">{countdown}s</strong>
              </p>
            )}
          </div>
        </Card>

        <p className="text-center text-xs text-slate-400 mt-4 font-medium">
          Demo OTP: <strong>123456</strong>
        </p>
      </div>
    </div>
  );
};

export default OTPPage;
