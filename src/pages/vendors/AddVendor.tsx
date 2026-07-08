import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck, Phone, Save, MapPin } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { db, type Vendor } from '../../lib/db';
import { useAuthStore } from '../../store/useAuthStore';
import { syncEngine } from '../../lib/sync';

const AddVendor: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();

  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30');
  const [address, setAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    if (!store?.id) { setError('Store not set up. Please complete onboarding.'); return; }

    setIsSaving(true);
    setError('');
    try {
      const now = new Date().toISOString();
      const vendorId = `ven_${Math.random().toString(36).substring(2, 10)}`;
      const newVendor: Vendor = {
        id: vendorId,
        storeId: store.id,
        name: name.trim(),
        contactPerson: contactPerson.trim() || undefined,
        phone: phone.trim(),
        gstNumber: gstNumber.trim() || undefined,
        paymentTerms: paymentTerms,
        address: address.trim() || undefined,
        outstandingAmount: 0,
        totalPurchased: 0,
        isActive: true,
        createdAt: now,
        updatedAt: now,
        _syncStatus: 'pending',
        _lastModified: Date.now(),
      };
      await db.vendors.add(newVendor);
      await syncEngine.enqueue('vendors', 'insert', vendorId, newVendor);
      navigate('/vendors');
    } catch (err: any) {
      setError(err.message || 'Failed to save vendor. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/vendors')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Add New Vendor</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Register supplier for purchase tracking</p>
        </div>
      </div>

      <Card variant="elevated" padding="md">
        {error && (
          <div className="bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-sm text-danger font-semibold mb-4">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Company / Vendor Name *"
            placeholder="e.g. Amul Co-operative Ltd."
            value={name}
            onChange={e => setName(e.target.value)}
            icon={<Truck className="h-4 w-4" />}
            required
          />

          <Input
            label="Contact Person"
            placeholder="e.g. Rajesh Mehta"
            value={contactPerson}
            onChange={e => setContactPerson(e.target.value)}
          />

          <Input
            label="Phone Number *"
            placeholder="10-digit mobile number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            icon={<Phone className="h-4 w-4" />}
            required
          />

          <Input
            label="GSTIN Number (Optional)"
            placeholder="24AAAAA0000A1Z5"
            value={gstNumber}
            onChange={e => setGstNumber(e.target.value.toUpperCase())}
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-1.5">
                Payment Terms
              </label>
              <select
                value={paymentTerms}
                onChange={e => setPaymentTerms(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="Net 7">Net 7 Days</option>
                <option value="Net 15">Net 15 Days</option>
                <option value="Net 30">Net 30 Days</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
              </select>
            </div>

            <Input
              label="Address"
              placeholder="City, State"
              value={address}
              onChange={e => setAddress(e.target.value)}
              icon={<MapPin className="h-4 w-4" />}
            />
          </div>

          <div className="pt-3 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => navigate('/vendors')}>
              Cancel
            </Button>
            <Button type="submit" fullWidth loading={isSaving} icon={<Save className="h-4 w-4" />}>
              Save Vendor
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddVendor;
