import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Minus, X, Printer, Share2, IndianRupee, ScanBarcode, User, Check, XCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useInventoryStore } from '../../store/useInventoryStore';
import { useOrderStore } from '../../store/useOrderStore';
import { useAuthStore } from '../../store/useAuthStore';
import { db, type Invoice } from '../../lib/db';
import { syncEngine } from '../../lib/sync';

interface CartItem {
  id: string; name: string; qty: number; price: number; gstRate: number;
}

const InvoiceGenerator: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();
  const { products, loadProducts } = useInventoryStore();
  const { createOrder } = useOrderStore();

  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'credit'>('cash');
  const [customerName, setCustomerName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (store?.id) loadProducts(store.id);
  }, [store?.id]);

  const filteredProducts = products.filter(p =>
    p.isActive && p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: typeof products[0]) => {
    const existing = cart.find(c => c.id === product.id);
    if (existing) {
      if (existing.qty >= product.currentStock) {
        setErrorMsg(`Only ${product.currentStock} units available for ${product.name}.`);
        setTimeout(() => setErrorMsg(''), 3000);
        return;
      }
      setCart(cart.map(c => c.id === product.id ? { ...c, qty: c.qty + 1 } : c));
    } else {
      if (product.currentStock <= 0) {
        setErrorMsg(`${product.name} is out of stock.`);
        setTimeout(() => setErrorMsg(''), 3000);
        return;
      }
      setCart([...cart, { id: product.id, name: product.name, qty: 1, price: product.sellingPrice, gstRate: product.gstRate }]);
    }
    setSearch('');
  };

  const updateQty = (id: string, delta: number) => {
    setCart(cart.map(c => {
      if (c.id !== id) return c;
      const newQty = c.qty + delta;
      return newQty <= 0 ? null! : { ...c, qty: newQty };
    }).filter(Boolean));
  };

  const subtotal = cart.reduce((a, c) => a + c.price * c.qty, 0);
  const taxAmount = cart.reduce((a, c) => a + (c.price * c.qty * c.gstRate / 100), 0);
  const totalAmount = Math.round(subtotal + taxAmount - discount);

  const handleBill = async () => {
    if (cart.length === 0) return;
    if (!store?.id) { setErrorMsg('Store not set up.'); return; }
    setIsSaving(true);
    setErrorMsg('');
    try {
      // Build order items
      const items = cart.map(c => ({
        productId: c.id,
        productName: c.name,
        quantity: c.qty,
        unitPrice: c.price,
        discountPercent: 0,
        taxPercent: c.gstRate,
        total: Math.round(c.price * c.qty * (1 + c.gstRate / 100)),
        returnedQty: 0,
      }));

      // Create the order in the DB (this also handles stock deduction and cash book)
      const orderId = await createOrder(
        {
          channel: 'walkin',
          subtotal,
          discountAmount: discount,
          taxAmount: Math.round(taxAmount),
          totalAmount,
          paymentMethod,
          paymentStatus: paymentMethod === 'credit' ? 'partial' : 'paid',
          notes: customerName ? `Customer: ${customerName}` : undefined,
        },
        items,
        store.id
      );

      // Also create an Invoice record directly for receipt display
      const invoiceId = `inv_${Math.random().toString(36).substring(2, 10)}`;
      const invoiceNumber = `INV-${Date.now().toString().substring(6)}`;
      const now = new Date().toISOString();
      const invoice: Invoice = {
        id: invoiceId,
        storeId: store.id,
        orderId,
        invoiceNumber,
        type: 'sale',
        subtotal,
        discountAmount: discount,
        cgstAmount: Math.round(taxAmount / 2),
        sgstAmount: Math.round(taxAmount / 2),
        igstAmount: 0,
        totalAmount,
        paymentMethod,
        paymentStatus: paymentMethod === 'credit' ? 'partial' : 'paid',
        createdBy: localStorage.getItem('auth_user_id') || 'system',
        createdAt: now,
        _syncStatus: 'pending',
        _lastModified: Date.now(),
      };
      await db.invoices.add(invoice);
      await syncEngine.enqueue('invoices', 'insert', invoiceId, invoice);

      navigate(`/billing/receipt/${invoiceId}`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to generate bill. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Product Search Panel */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-black text-slate-800 dark:text-white flex-1">New Bill</h1>
          <Button size="sm" variant="outline" icon={<ScanBarcode className="h-3.5 w-3.5" />} onClick={() => navigate('/inventory/scanner')}>Scan</Button>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-danger/5 border border-danger/20 text-sm text-danger font-semibold">
            <XCircle className="h-4 w-4 flex-shrink-0" /> {errorMsg}
          </div>
        )}

        <Input
          placeholder="Search products by name or barcode..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          icon={<Search className="h-4 w-4" />}
          autoFocus
        />

        {/* Search Results */}
        {search && (
          <Card variant="elevated" padding="sm">
            <div className="space-y-1 max-h-56 overflow-y-auto">
              {filteredProducts.length === 0 ? (
                <p className="text-sm text-slate-400 font-medium px-3 py-4 text-center">No products found</p>
              ) : filteredProducts.map(p => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="flex items-center justify-between w-full px-3 py-2.5 rounded-xl hover:bg-primary/5 hover:text-primary text-left transition-all"
                >
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{p.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400">Stock: {p.currentStock}</span>
                    <span className="text-sm font-black text-primary">₹{p.sellingPrice}</span>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Cart Items */}
        <Card variant="elevated" padding="none">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <Search className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-medium text-slate-400">Search and add products above</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-400 uppercase tracking-wide">
                <div className="col-span-5">Product</div>
                <div className="col-span-2 text-center">Qty</div>
                <div className="col-span-2 text-right">Price</div>
                <div className="col-span-2 text-right">Total</div>
                <div className="col-span-1" />
              </div>
              {cart.map(item => (
                <div key={item.id} className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-slate-50 dark:border-slate-800/50 items-center last:border-0">
                  <div className="col-span-5">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{item.name}</p>
                    <p className="text-xs text-slate-400 font-medium">GST: {item.gstRate}%</p>
                  </div>
                  <div className="col-span-2 flex items-center justify-center gap-1.5">
                    <button onClick={() => updateQty(item.id, -1)} className="h-6 w-6 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-danger/20 hover:text-danger transition-colors">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-sm font-black text-slate-800 dark:text-white w-5 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="h-6 w-6 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-primary/20 hover:text-primary transition-colors">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="col-span-2 text-right text-xs font-medium text-slate-500">₹{item.price}</div>
                  <div className="col-span-2 text-right text-sm font-black text-slate-800 dark:text-white">₹{(item.price * item.qty).toLocaleString('en-IN')}</div>
                  <div className="col-span-1 flex justify-end">
                    <button onClick={() => setCart(cart.filter(c => c.id !== item.id))} className="text-slate-300 hover:text-danger transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
        </Card>
      </div>

      {/* Summary + Checkout Panel */}
      <div className="space-y-4">
        {/* Customer */}
        <Card variant="elevated" padding="md">
          <Input label="Customer (Optional)" placeholder="Walk-in customer" value={customerName} onChange={e => setCustomerName(e.target.value)} icon={<User className="h-4 w-4" />} />
        </Card>

        {/* Totals */}
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">Bill Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Subtotal ({cart.reduce((a, c) => a + c.qty, 0)} items)</span>
              <span className="font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>GST</span>
              <span className="font-bold">₹{taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
              <span>Discount</span>
              <div className="flex items-center gap-2">
                <span>₹</span>
                <input type="number" value={discount} onChange={e => setDiscount(Number(e.target.value))}
                  className="w-16 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs font-bold text-right focus:outline-none focus:ring-1 focus:ring-primary/30" />
              </div>
            </div>
            <div className="flex justify-between text-base font-black text-slate-800 dark:text-white pt-3 border-t border-slate-100 dark:border-slate-700">
              <span>Total</span>
              <span className="text-primary">₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </Card>

        {/* Payment Method */}
        <Card variant="elevated" padding="md">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">Payment Method</p>
          <div className="grid grid-cols-3 gap-2">
            {(['cash', 'upi', 'credit'] as const).map(method => (
              <button
                key={method}
                onClick={() => setPaymentMethod(method)}
                className={`py-2.5 rounded-xl text-xs font-bold border-2 capitalize transition-all ${paymentMethod === method ? 'border-primary bg-primary text-white' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}
              >
                {method === 'upi' ? 'UPI / QR' : method}
              </button>
            ))}
          </div>
        </Card>

        {/* Actions */}
        <div className="space-y-3">
          <Button fullWidth size="lg" loading={isSaving} disabled={cart.length === 0} onClick={handleBill}>
            <IndianRupee className="h-4 w-4 mr-2" />
            Generate Bill ₹{totalAmount.toLocaleString('en-IN')}
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" fullWidth size="sm" icon={<Printer className="h-3.5 w-3.5" />}>Print</Button>
            <Button variant="outline" fullWidth size="sm" icon={<Share2 className="h-3.5 w-3.5" />}>WhatsApp</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;
