import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Package, IndianRupee, Tag, BarChart, Calendar, Hash, Check, XCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { useInventoryStore } from '../../store/useInventoryStore';
import { useAuthStore } from '../../store/useAuthStore';

const gstRates = [0, 5, 12, 18, 28];
const units = ['pcs', 'kg', 'g', 'L', 'mL', 'dozen', 'pack', 'box', 'bundle', 'meter'];
const categories = ['Grocery', 'Dairy', 'Snacks', 'Beverages', 'Detergent', 'Personal Care', 'Medicine', 'Stationery', 'Other'];

const AddEditProduct: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;
  const { store } = useAuthStore();
  const { products, addProduct, updateProduct } = useInventoryStore();

  const existing = isEdit ? products.find(p => p.id === id) : null;

  const [form, setForm] = useState({
    name: existing?.name || '',
    barcode: existing?.barcode || '',
    categoryId: existing?.categoryId || 'Grocery',
    unit: existing?.unit || 'pcs',
    purchasePrice: existing?.purchasePrice?.toString() || '',
    sellingPrice: existing?.sellingPrice?.toString() || '',
    mrp: existing?.mrp?.toString() || '',
    gstRate: existing?.gstRate ?? 5,
    currentStock: existing?.currentStock?.toString() || '',
    minStock: existing?.minStock?.toString() || '5',
    expiryDate: existing?.expiryDate || '',
    batchNumber: existing?.batchNumber || '',
    hsnCode: existing?.hsnCode || '',
    description: '',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // If products load after page loads (e.g. on refresh), sync form
  useEffect(() => {
    if (isEdit && existing && !form.name) {
      setForm({
        name: existing.name || '',
        barcode: existing.barcode || '',
        categoryId: existing.categoryId || 'Grocery',
        unit: existing.unit || 'pcs',
        purchasePrice: existing.purchasePrice?.toString() || '',
        sellingPrice: existing.sellingPrice?.toString() || '',
        mrp: existing.mrp?.toString() || '',
        gstRate: existing.gstRate ?? 5,
        currentStock: existing.currentStock?.toString() || '',
        minStock: existing.minStock?.toString() || '5',
        expiryDate: existing.expiryDate || '',
        batchNumber: existing.batchNumber || '',
        hsnCode: existing.hsnCode || '',
        description: '',
      });
    }
  }, [existing]);

  const update = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const margin = form.purchasePrice && form.sellingPrice
    ? (((Number(form.sellingPrice) - Number(form.purchasePrice)) / Number(form.sellingPrice)) * 100).toFixed(1)
    : null;

  const handleSave = async () => {
    if (!form.name.trim() || !form.sellingPrice || !form.purchasePrice) {
      setErrorMsg('Product name, purchase price and selling price are required.');
      return;
    }
    if (!store?.id) {
      setErrorMsg('Store not set up. Please complete onboarding first.');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');
    try {
      if (isEdit && id) {
        await updateProduct(id, {
          name: form.name.trim(),
          barcode: form.barcode.trim() || undefined,
          categoryId: form.categoryId,
          unit: form.unit,
          purchasePrice: Number(form.purchasePrice),
          sellingPrice: Number(form.sellingPrice),
          mrp: form.mrp ? Number(form.mrp) : undefined,
          gstRate: form.gstRate,
          currentStock: Number(form.currentStock) || 0,
          minStock: Number(form.minStock) || 5,
          expiryDate: form.expiryDate || undefined,
          batchNumber: form.batchNumber.trim() || undefined,
          hsnCode: form.hsnCode.trim() || undefined,
        });
        setSuccessMsg('Product updated successfully!');
        setTimeout(() => navigate('/inventory'), 1000);
      } else {
        await addProduct({
          name: form.name.trim(),
          barcode: form.barcode.trim() || undefined,
          categoryId: form.categoryId,
          unit: form.unit as any,
          purchasePrice: Number(form.purchasePrice),
          sellingPrice: Number(form.sellingPrice),
          mrp: form.mrp ? Number(form.mrp) : undefined,
          gstRate: form.gstRate,
          minStock: Number(form.minStock) || 5,
          expiryDate: form.expiryDate || undefined,
          batchNumber: form.batchNumber.trim() || undefined,
          hsnCode: form.hsnCode.trim() || undefined,
          images: [],
          tags: [],
          isActive: true,
          vendorId: undefined,
          sku: undefined,
          lotNumber: undefined,
        }, store.id, Number(form.currentStock) || 0);
        setSuccessMsg('Product added successfully!');
        setTimeout(() => navigate('/inventory'), 1000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to save product. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/inventory')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Fill in product details below</p>
        </div>
      </div>

      {/* Feedback Messages */}
      {successMsg && (
        <div className="bg-success/10 border border-success/20 rounded-xl px-4 py-3 text-sm text-success font-semibold flex items-center gap-2">
          <Check className="h-4 w-4" /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-sm text-danger font-semibold flex items-center gap-2">
          <XCircle className="h-4 w-4" /> {errorMsg}
        </div>
      )}

      {/* Basic Info */}
      <Card variant="elevated" padding="md">
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
          <Package className="h-4 w-4 text-primary" /> Product Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Input label="Product Name *" placeholder="e.g., Amul Butter 500g" value={form.name} onChange={e => update('name', e.target.value)} />
          </div>
          <Input label="Barcode / SKU" placeholder="Scan or enter barcode" value={form.barcode} onChange={e => update('barcode', e.target.value)} icon={<Hash className="h-4 w-4" />} />
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">Category *</label>
            <select value={form.categoryId} onChange={e => update('categoryId', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">Unit of Measure *</label>
            <select value={form.unit} onChange={e => update('unit', e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary">
              {units.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <Input label="Description" placeholder="Optional product description" value={form.description} onChange={e => update('description', e.target.value)} icon={<Tag className="h-4 w-4" />} />
        </div>
      </Card>

      {/* Pricing */}
      <Card variant="elevated" padding="md">
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
          <IndianRupee className="h-4 w-4 text-success" /> Pricing &amp; Tax
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <Input label="Purchase Price *" placeholder="0.00" type="number" value={form.purchasePrice} onChange={e => update('purchasePrice', e.target.value)} icon={<IndianRupee className="h-4 w-4" />} />
          <Input label="Selling Price *" placeholder="0.00" type="number" value={form.sellingPrice} onChange={e => update('sellingPrice', e.target.value)} icon={<IndianRupee className="h-4 w-4" />} />
          <Input label="MRP" placeholder="0.00" type="number" value={form.mrp} onChange={e => update('mrp', e.target.value)} icon={<IndianRupee className="h-4 w-4" />} />
          <div>
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">GST Rate (%)</label>
            <div className="flex gap-2 flex-wrap">
              {gstRates.map(r => (
                <button key={r} type="button" onClick={() => update('gstRate', r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all ${form.gstRate === r ? 'border-primary bg-primary/10 text-primary' : 'border-slate-200 dark:border-slate-700 text-slate-500'}`}>
                  {r}%
                </button>
              ))}
            </div>
          </div>
          <Input label="HSN Code" placeholder="e.g., 0405" value={form.hsnCode} onChange={e => update('hsnCode', e.target.value)} />
          {margin !== null && (
            <div className="flex items-center justify-center rounded-xl bg-success/10 border border-success/20 p-4">
              <div className="text-center">
                <p className="text-2xs font-bold text-slate-500 uppercase tracking-wide">Profit Margin</p>
                <p className={`text-2xl font-black ${Number(margin) > 0 ? 'text-success' : 'text-danger'}`}>{margin}%</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Stock */}
      <Card variant="elevated" padding="md">
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4 flex items-center gap-2">
          <BarChart className="h-4 w-4 text-warning" /> Stock &amp; Batch Info
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Input label={isEdit ? 'Current Stock' : 'Initial Stock'} placeholder="0" type="number" value={form.currentStock} onChange={e => update('currentStock', e.target.value)} />
          <Input label="Minimum Stock Alert" placeholder="5" type="number" value={form.minStock} onChange={e => update('minStock', e.target.value)} />
          <Input label="Expiry Date" type="date" value={form.expiryDate} onChange={e => update('expiryDate', e.target.value)} icon={<Calendar className="h-4 w-4" />} />
          <Input label="Batch Number" placeholder="BTH-2024-09" value={form.batchNumber} onChange={e => update('batchNumber', e.target.value)} />
        </div>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <Button variant="outline" onClick={() => navigate('/inventory')}>Cancel</Button>
        <Button loading={isSaving} onClick={handleSave} icon={<Save className="h-4 w-4" />}>
          {isEdit ? 'Update Product' : 'Add Product'}
        </Button>
      </div>
    </div>
  );
};

export default AddEditProduct;
