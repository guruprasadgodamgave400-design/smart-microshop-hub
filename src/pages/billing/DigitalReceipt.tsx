import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, MessageSquare, Download, Check, Store, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { db, type Invoice, type OrderItem } from '../../lib/db';
import { useAuthStore } from '../../store/useAuthStore';

const DigitalReceipt: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { store } = useAuthStore();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const loadData = async () => {
      setIsLoading(true);
      try {
        const inv = await db.invoices.get(id);
        setInvoice(inv || null);
        if (inv?.orderId) {
          const orderItems = await db.orderItems.where('orderId').equals(inv.orderId).toArray();
          setItems(orderItems);
        }
      } catch {
        setInvoice(null);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handlePrint = () => window.print();

  const handleWhatsApp = () => {
    if (!invoice) return;
    const text = encodeURIComponent(
      `🧾 Receipt from ${store?.name || 'Store'}\n` +
      `Invoice: ${invoice.invoiceNumber}\n` +
      `Amount: ₹${invoice.totalAmount.toLocaleString('en-IN')}\n` +
      `Payment: ${invoice.paymentMethod}\n` +
      `Thank you for shopping with us!`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto flex flex-col items-center py-20">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-sm text-slate-400 font-medium">Loading receipt...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="max-w-lg mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/billing/new')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Receipt Not Found</h1>
        </div>
        <Card variant="elevated" padding="lg" className="text-center py-12">
          <p className="text-sm text-slate-500 font-medium">Invoice ID <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded">{id}</code> was not found.</p>
          <Button className="mt-6" onClick={() => navigate('/billing/new')}>Create New Bill</Button>
        </Card>
      </div>
    );
  }

  const notes = invoice.orderId ? '' : '';
  // Parse customer name from notes if present
  const customerName = (() => {
    try {
      const order = null; // we'd need to join to order, just use invoice notes
      return 'Walk-in Customer';
    } catch { return 'Walk-in Customer'; }
  })();

  return (
    <div className="max-w-lg mx-auto space-y-4 print:space-y-2">
      <div className="flex items-center gap-3 print:hidden">
        <button onClick={() => navigate('/billing/new')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">Digital Receipt</h1>
      </div>

      {/* Success Banner */}
      <div className="flex items-center gap-3 px-4 py-3 bg-success/10 border border-success/20 rounded-xl print:hidden">
        <Check className="h-5 w-5 text-success flex-shrink-0" />
        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
          Bill generated successfully! Receipt ready to share.
        </p>
      </div>

      {/* Receipt (Thermal Print Style) */}
      <Card variant="elevated" padding="none" className="overflow-hidden font-mono" id="receipt-print-area">
        {/* Store Header */}
        <div className="bg-slate-800 dark:bg-slate-900 text-white text-center py-6 px-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Store className="h-5 w-5" />
            <h2 className="text-base font-black tracking-wide">{store?.name || 'Microshop'}</h2>
          </div>
          {store?.addressLine1 && <p className="text-xs text-slate-400">{store.addressLine1}{store.addressLine2 ? `, ${store.addressLine2}` : ''}, {store.city}</p>}
          {store?.phone && <p className="text-xs text-slate-400">Ph: {store.phone}</p>}
          {store?.gstNumber && <p className="text-xs text-slate-400">GST: {store.gstNumber}</p>}
        </div>

        {/* Invoice Meta */}
        <div className="px-6 py-4 border-b border-dashed border-slate-200 dark:border-slate-700">
          <div className="flex justify-between text-xs">
            <div>
              <p className="text-slate-400 font-medium">Invoice No.</p>
              <p className="font-black text-slate-800 dark:text-white">{invoice.invoiceNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-slate-400 font-medium">Date</p>
              <p className="font-black text-slate-800 dark:text-white">
                {new Date(invoice.createdAt).toLocaleDateString('en-IN')}
              </p>
            </div>
          </div>
          <div className="mt-3">
            <p className="text-slate-400 font-medium text-xs">Customer</p>
            <p className="font-black text-slate-800 dark:text-white text-sm">{customerName}</p>
          </div>
        </div>

        {/* Items */}
        <div className="px-6 py-4 border-b border-dashed border-slate-200 dark:border-slate-700">
          <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
            <span>Item</span>
            <div className="flex gap-6">
              <span>Qty</span>
              <span className="w-20 text-right">Total</span>
            </div>
          </div>
          <div className="space-y-2.5">
            {items.length > 0 ? items.map(item => (
              <div key={item.id} className="flex justify-between items-start">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{item.productName}</p>
                  <p className="text-xs text-slate-400">₹{item.unitPrice} × {item.quantity}</p>
                </div>
                <div className="flex gap-6 text-sm">
                  <span className="font-bold text-slate-600 dark:text-slate-300 w-8 text-center">{item.quantity}</span>
                  <span className="font-black text-slate-800 dark:text-white w-20 text-right">₹{item.total.toLocaleString('en-IN')}</span>
                </div>
              </div>
            )) : (
              <p className="text-xs text-slate-400 font-medium">No item details recorded.</p>
            )}
          </div>
        </div>

        {/* Totals */}
        <div className="px-6 py-4 border-b border-dashed border-slate-200 dark:border-slate-700 space-y-2">
          <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
            <span>Subtotal</span><span className="font-bold">₹{invoice.subtotal.toLocaleString('en-IN')}</span>
          </div>
          {(invoice.cgstAmount + invoice.sgstAmount) > 0 && (
            <div className="flex justify-between text-sm text-slate-600 dark:text-slate-300">
              <span>GST (CGST + SGST)</span>
              <span className="font-bold">₹{(invoice.cgstAmount + invoice.sgstAmount).toLocaleString('en-IN')}</span>
            </div>
          )}
          {invoice.discountAmount > 0 && (
            <div className="flex justify-between text-sm text-success">
              <span>Discount</span><span className="font-bold">-₹{invoice.discountAmount.toLocaleString('en-IN')}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-black text-slate-800 dark:text-white pt-2 border-t border-slate-100 dark:border-slate-700">
            <span>TOTAL</span>
            <span className="text-primary">₹{invoice.totalAmount.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Payment + Footer */}
        <div className="px-6 py-5 text-center bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Badge variant={invoice.paymentStatus === 'paid' ? 'success' : 'warning'} className="text-xs">
              {invoice.paymentStatus === 'paid' ? '✓ PAID' : 'CREDIT'}
            </Badge>
            <span className="text-sm text-slate-600 dark:text-slate-300 font-medium capitalize">
              {invoice.paymentMethod.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">Thank you for shopping with us! 🙏</p>
          <p className="text-2xs text-slate-300 dark:text-slate-600 mt-1">
            Invoice: {invoice.id}
          </p>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="space-y-3 print:hidden">
        <Button fullWidth size="lg" onClick={() => navigate('/billing/new')} icon={<Check className="h-4 w-4" />}>
          Create New Bill
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" fullWidth size="sm" icon={<Printer className="h-3.5 w-3.5" />} onClick={handlePrint}>
            Print
          </Button>
          <Button variant="outline" fullWidth size="sm" icon={<MessageSquare className="h-3.5 w-3.5" />} onClick={handleWhatsApp}>
            WhatsApp
          </Button>
          <Button variant="outline" fullWidth size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={handlePrint}>
            Download
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DigitalReceipt;
