import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Upload, Camera, Check, AlertCircle, RefreshCw, FileText } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';

const mockOCRResult = {
  vendorName: 'Amul Co-operative Ltd.',
  invoiceNumber: 'INV-2024-08-00892',
  invoiceDate: '2026-07-04',
  gstNumber: '24AAAAA0000A1Z5',
  totalAmount: 18450,
  confidence: 0.91,
  lineItems: [
    { name: 'Amul Butter 500g', qty: 24, rate: 245, amount: 5880, confidence: 0.96 },
    { name: 'Amul Milk 1L', qty: 48, rate: 68, amount: 3264, confidence: 0.94 },
    { name: 'Amul Cheese 200g', qty: 12, rate: 185, amount: 2220, confidence: 0.87 },
    { name: 'Amul Ice Cream 1L', qty: 18, rate: 395, amount: 7110, confidence: 0.72 },
  ]
};

type Phase = 'upload' | 'processing' | 'review' | 'confirmed';

const ReceiptOCR: React.FC = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<Phase>('upload');
  const [result, setResult] = useState(mockOCRResult);

  const simulateOCR = () => {
    setPhase('processing');
    setTimeout(() => setPhase('review'), 2500);
  };

  const getConfidenceColor = (c: number) => c >= 0.9 ? 'text-success' : c >= 0.75 ? 'text-warning' : 'text-danger';
  const getConfidenceBadge = (c: number): 'success' | 'warning' | 'danger' => c >= 0.9 ? 'success' : c >= 0.75 ? 'warning' : 'danger';

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/inventory')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Receipt OCR Scanner</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Auto-extract purchase data from vendor receipts</p>
        </div>
      </div>

      {/* Upload Phase */}
      {phase === 'upload' && (
        <Card variant="elevated" padding="md">
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl p-12 flex flex-col items-center text-center hover:border-primary/50 transition-colors cursor-pointer" onClick={simulateOCR}>
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-base font-bold text-slate-700 dark:text-slate-200 mb-2">Upload or Capture Receipt</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-6 max-w-sm">
              Upload a photo of your vendor's bill or purchase invoice. AI will extract all product details automatically.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" icon={<Camera className="h-4 w-4" />} onClick={simulateOCR}>Take Photo</Button>
              <Button icon={<Upload className="h-4 w-4" />} onClick={simulateOCR}>Upload Image</Button>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <AlertCircle className="h-3.5 w-3.5 text-primary flex-shrink-0" />
            Supports JPG, PNG, PDF up to 10MB. Works best with clear, well-lit photos.
          </div>
        </Card>
      )}

      {/* Processing Phase */}
      {phase === 'processing' && (
        <Card variant="elevated" padding="lg" className="flex flex-col items-center py-16 text-center">
          <div className="relative h-20 w-20 mb-6">
            <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center">
              <FileText className="h-10 w-10 text-primary" />
            </div>
            <div className="absolute -right-2 -top-2 h-8 w-8 rounded-full bg-warning flex items-center justify-center">
              <RefreshCw className="h-4 w-4 text-white animate-spin" />
            </div>
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">AI Processing Receipt...</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-6">Extracting product details, prices, and quantities</p>
          <div className="w-full max-w-xs bg-slate-100 dark:bg-slate-700 rounded-full h-2">
            <div className="bg-primary h-2 rounded-full" style={{ width: '60%', animation: 'progress 2.5s linear' }} />
          </div>
          <div className="mt-4 space-y-2 text-xs text-slate-400 font-medium">
            {['Detecting vendor details...', 'Extracting line items...', 'Calculating totals...'].map((s, i) => (
              <div key={i} className="flex items-center gap-2 justify-center">
                <Check className="h-3 w-3 text-success" />
                <span>{s}</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Review Phase */}
      {phase === 'review' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 px-4 py-3 bg-success/10 border border-success/20 rounded-xl">
            <Check className="h-4 w-4 text-success flex-shrink-0" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              OCR extraction complete with <strong>{Math.round(result.confidence * 100)}%</strong> overall confidence. Please review and correct if needed.
            </p>
          </div>

          {/* Vendor Header Info */}
          <Card variant="elevated" padding="md">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">Vendor & Invoice Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Vendor Name" value={result.vendorName} onChange={e => setResult(r => ({ ...r, vendorName: e.target.value }))} />
              <Input label="Invoice Number" value={result.invoiceNumber} onChange={e => setResult(r => ({ ...r, invoiceNumber: e.target.value }))} />
              <Input label="Invoice Date" type="date" value={result.invoiceDate} onChange={e => setResult(r => ({ ...r, invoiceDate: e.target.value }))} />
              <Input label="GST Number" value={result.gstNumber} onChange={e => setResult(r => ({ ...r, gstNumber: e.target.value }))} />
            </div>
          </Card>

          {/* Line Items */}
          <Card variant="elevated" padding="md">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">Extracted Line Items</h3>
            <div className="space-y-3">
              {result.lineItems.map((item, i) => (
                <div key={i} className={`flex items-center gap-3 p-3.5 rounded-xl border ${item.confidence < 0.8 ? 'border-warning/30 bg-warning/5' : 'border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30'}`}>
                  <div className="flex-1 grid grid-cols-4 gap-2">
                    <input className="col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-primary/30"
                      value={item.name} onChange={e => {
                        const items = [...result.lineItems];
                        items[i] = { ...items[i], name: e.target.value };
                        setResult(r => ({ ...r, lineItems: items }));
                      }} />
                    <input type="number" className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-semibold text-center text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-primary/30"
                      value={item.qty} onChange={e => {
                        const items = [...result.lineItems];
                        items[i] = { ...items[i], qty: Number(e.target.value) };
                        setResult(r => ({ ...r, lineItems: items }));
                      }} />
                    <input type="number" className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-semibold text-right text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-primary/30"
                      value={item.rate} onChange={e => {
                        const items = [...result.lineItems];
                        items[i] = { ...items[i], rate: Number(e.target.value) };
                        setResult(r => ({ ...r, lineItems: items }));
                      }} />
                  </div>
                  <Badge variant={getConfidenceBadge(item.confidence)} className="flex-shrink-0 text-2xs">
                    {Math.round(item.confidence * 100)}%
                  </Badge>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700 mt-4">
              <span className="text-sm font-bold text-slate-700 dark:text-slate-200">Total Amount</span>
              <span className="text-lg font-black text-slate-800 dark:text-white">₹{result.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setPhase('upload')} fullWidth>Scan Again</Button>
            <Button fullWidth onClick={() => setPhase('confirmed')} icon={<Check className="h-4 w-4" />}>Confirm & Update Inventory</Button>
          </div>
        </div>
      )}

      {/* Confirmed Phase */}
      {phase === 'confirmed' && (
        <Card variant="elevated" padding="lg" className="flex flex-col items-center py-16 text-center">
          <div className="h-20 w-20 rounded-2xl bg-success/10 flex items-center justify-center mb-6">
            <Check className="h-10 w-10 text-success" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Inventory Updated!</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-6">
            {result.lineItems.length} products have been updated with the latest stock and pricing data.
          </p>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setPhase('upload')}>Scan Another</Button>
            <Button onClick={() => navigate('/inventory')}>Back to Inventory</Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ReceiptOCR;
