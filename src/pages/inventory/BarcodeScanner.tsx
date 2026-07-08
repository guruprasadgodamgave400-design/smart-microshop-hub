import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Flashlight, X, Package, Check } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const mockScanResult = {
  barcode: '8901396023791',
  product: { name: 'Amul Butter 500g', category: 'Dairy', sellingPrice: 290, purchasePrice: 245, currentStock: 24 }
};

const BarcodeScanner: React.FC = () => {
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<typeof mockScanResult | null>(null);
  const [torchOn, setTorchOn] = useState(false);

  const simulateScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setResult(mockScanResult);
    }, 2000);
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/inventory')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Barcode Scanner</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Scan product barcode to look up or add</p>
        </div>
      </div>

      {/* Camera Viewfinder */}
      <Card variant="elevated" padding="none" className="overflow-hidden">
        <div className="relative bg-slate-900 aspect-square flex items-center justify-center">
          {/* Simulated camera feed */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900">
            {scanning && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-48 w-48 border-2 border-primary rounded-2xl relative">
                  <div className="absolute top-0 left-0 right-0 h-1 bg-primary animate-bounce opacity-80" />
                  <span className="absolute inset-0 flex items-center justify-center text-white/30 text-xs font-medium">Scanning...</span>
                </div>
              </div>
            )}
            {!scanning && !result && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-white/40">
                  <Camera className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium">Camera Preview</p>
                  <p className="text-xs mt-1">Tap "Start Scanning" to begin</p>
                </div>
              </div>
            )}
            {/* Scanning Line Overlay */}
            {scanning && (
              <div className="absolute inset-12 border-2 border-dashed border-primary/40 rounded-2xl" />
            )}
          </div>

          {/* Controls overlay */}
          <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center gap-4 z-10">
            <button
              onClick={() => setTorchOn(t => !t)}
              className={`p-3 rounded-full ${torchOn ? 'bg-yellow-400' : 'bg-white/20'} backdrop-blur-sm`}
            >
              <span className="text-lg">🔦</span>
            </button>
            <Button
              size="lg"
              className={scanning ? 'bg-danger' : 'bg-primary'}
              onClick={scanning ? () => setScanning(false) : simulateScan}
              icon={scanning ? <X className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
            >
              {scanning ? 'Cancel' : 'Start Scanning'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Manual Entry */}
      <Card variant="default" padding="md">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Or enter barcode manually</p>
        <div className="flex gap-3">
          <input
            placeholder="Enter barcode number..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
          <Button size="sm" onClick={() => setResult(mockScanResult)}>Lookup</Button>
        </div>
      </Card>

      {/* Scan Result */}
      {result && (
        <Card variant="elevated" padding="md" className="border-success/20 bg-success/5">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-success/20 text-success flex-shrink-0">
              <Check className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-base font-bold text-slate-800 dark:text-white">{result.product.name}</p>
                <Badge variant="success">Found</Badge>
              </div>
              <p className="text-xs text-slate-500 font-medium mb-2">Barcode: {result.barcode}</p>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2.5">
                  <p className="text-xs text-slate-400 font-medium">Selling</p>
                  <p className="text-sm font-black text-slate-800 dark:text-white">₹{result.product.sellingPrice}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2.5">
                  <p className="text-xs text-slate-400 font-medium">Stock</p>
                  <p className="text-sm font-black text-slate-800 dark:text-white">{result.product.currentStock}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 rounded-xl p-2.5">
                  <p className="text-xs text-slate-400 font-medium">Category</p>
                  <p className="text-xs font-black text-slate-800 dark:text-white">{result.product.category}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="outline" fullWidth onClick={() => navigate(`/inventory/edit/${result.barcode}`)}>Edit Product</Button>
            <Button fullWidth onClick={() => navigate('/billing/new')}>Add to Bill</Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default BarcodeScanner;
