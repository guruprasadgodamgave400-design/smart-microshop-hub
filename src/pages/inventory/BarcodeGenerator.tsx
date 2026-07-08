import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Printer, Download, RefreshCw, Barcode } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

const mockProducts = [
  { id: 'p1', name: 'Amul Butter 500g', barcode: '8901262010012', price: 290 },
  { id: 'p2', name: 'Surf Excel 1kg', barcode: '8901030045123', price: 128 },
  { id: 'p3', name: 'Tata Salt 1kg', barcode: '8901058000124', price: 24 },
  { id: 'p4', name: 'Maggi Noodles 4-Pack', barcode: '8901058863412', price: 56 },
];

const BarcodeGenerator: React.FC = () => {
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState(mockProducts[0]);
  const [barcodeText, setBarcodeText] = useState(mockProducts[0].barcode);
  const [copies, setCopies] = useState(12);

  const generateNewBarcode = () => {
    const randomDigits = Math.floor(100000000000 + Math.random() * 900000000000).toString();
    setBarcodeText(`890${randomDigits.substring(3)}`);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/inventory')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Barcode Sticker Generator</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Generate EAN-13 barcodes for non-barcoded products</p>
        </div>
      </div>

      <Card variant="elevated" padding="md">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-1.5">
              Select Product
            </label>
            <select
              value={selectedProduct.id}
              onChange={e => {
                const p = mockProducts.find(x => x.id === e.target.value);
                if (p) {
                  setSelectedProduct(p);
                  setBarcodeText(p.barcode);
                }
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {mockProducts.map(p => <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>)}
            </select>
          </div>

          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <Input
                label="Barcode Number (EAN-13)"
                value={barcodeText}
                onChange={e => setBarcodeText(e.target.value)}
                icon={<Barcode className="h-4 w-4" />}
              />
            </div>
            <Button variant="outline" icon={<RefreshCw className="h-4 w-4" />} onClick={generateNewBarcode}>
              Generate Random
            </Button>
          </div>

          <Input
            label="Sticker Label Copies to Print"
            type="number"
            value={copies}
            onChange={e => setCopies(Number(e.target.value))}
          />
        </div>
      </Card>

      {/* Barcode Preview Grid */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Sticker Print Preview ({copies} stickers)</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: Math.min(copies, 6) }).map((_, i) => (
            <div key={i} className="p-3 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-center space-y-1">
              <p className="text-2xs font-bold text-slate-700 dark:text-slate-200 truncate">{selectedProduct.name}</p>
              {/* Simulated Barcode lines */}
              <div className="flex justify-center items-center gap-0.5 h-10 py-1">
                {[2,1,3,1,2,1,4,1,2,3,1,2,1,3,2,1,3,1,2,1].map((w, idx) => (
                  <span key={idx} className="h-full bg-slate-900 dark:bg-slate-100" style={{ width: `${w}px` }} />
                ))}
              </div>
              <p className="text-2xs font-mono font-bold text-slate-500">{barcodeText}</p>
              <p className="text-xs font-black text-primary">MRP ₹{selectedProduct.price}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex gap-3">
          <Button fullWidth icon={<Printer className="h-4 w-4" />}>
            Print Stickers ({copies})
          </Button>
          <Button variant="outline" fullWidth icon={<Download className="h-4 w-4" />}>
            Export Sheet PDF
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default BarcodeGenerator;
