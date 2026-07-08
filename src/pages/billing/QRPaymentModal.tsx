import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Copy, Share2, IndianRupee, QrCode } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const QRPaymentPage: React.FC = () => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const upiId = 'guptakirana@okicici';
  const amount = 766.1;

  const copyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5 max-w-md mx-auto">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/billing/new')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">UPI Dynamic QR Code</h1>
      </div>

      <Card variant="elevated" padding="md" className="text-center space-y-4">
        <Badge variant="primary" className="text-xs">Dynamic Amount QR</Badge>
        
        <div>
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">Scan to Pay</p>
          <p className="text-4xl font-black text-primary mt-1">₹{amount.toFixed(2)}</p>
        </div>

        {/* QR Code Graphic */}
        <div className="p-4 bg-white rounded-2xl border-2 border-slate-200 inline-block shadow-lg mx-auto">
          <div className="w-52 h-52 bg-slate-900 rounded-lg p-2 flex flex-col items-center justify-center relative">
            <QrCode className="w-44 h-44 text-white" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-10 w-10 rounded-xl bg-primary text-white font-black flex items-center justify-center text-sm border-2 border-white shadow-md">
                BHIM
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <span>UPI ID: <strong>{upiId}</strong></span>
          <button onClick={copyUpi} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-primary">
            <Copy className="h-3.5 w-3.5" />
          </button>
          {copied && <span className="text-2xs text-success font-bold">Copied!</span>}
        </div>

        <div className="flex items-center justify-center gap-3 pt-2">
          {['PhonePe', 'GooglePay', 'Paytm', 'BHIM'].map(app => (
            <span key={app} className="text-2xs font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
              {app}
            </span>
          ))}
        </div>
      </Card>

      <div className="space-y-3">
        <Button fullWidth size="lg" variant="success" icon={<CheckCircle2 className="h-5 w-5" />} onClick={() => navigate('/billing/receipt/INV-7521')}>
          Confirm Payment Received ₹{amount.toFixed(2)}
        </Button>
        <Button fullWidth variant="outline" onClick={() => navigate('/billing/new')}>
          Cancel Payment
        </Button>
      </div>
    </div>
  );
};

export default QRPaymentPage;
