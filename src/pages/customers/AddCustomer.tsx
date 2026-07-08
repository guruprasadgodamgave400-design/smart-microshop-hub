import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Phone, MapPin, CreditCard, Save } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useCustomerStore } from '../../store/useCustomerStore';
import { useAuthStore } from '../../store/useAuthStore';

const AddCustomer: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();
  const { addCustomer } = useCustomerStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [creditLimit, setCreditLimit] = useState('5000');
  const [groupTag, setGroupTag] = useState('Regular');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    if (!store?.id) { setError('Store not set up. Please complete onboarding.'); return; }

    setIsSaving(true);
    setError('');
    try {
      await addCustomer({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        address: address.trim() || undefined,
        creditLimit: Number(creditLimit) || 5000,
        creditScore: 'A',
        groupTags: [groupTag],
      }, store.id);
      navigate('/customers');
    } catch (err: any) {
      setError(err.message || 'Failed to save customer. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };


  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/customers')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Add New Customer</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Create customer account with credit tracking</p>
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
            label="Full Name *"
            placeholder="e.g. Ramesh Kumar"
            value={name}
            onChange={e => setName(e.target.value)}
            icon={<User className="h-4 w-4" />}
            required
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
            label="Email (Optional)"
            placeholder="email@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />

          <Input
            label="Address"
            placeholder="Flat/House No, Street, Landmark, Pincode"
            value={address}
            onChange={e => setAddress(e.target.value)}
            icon={<MapPin className="h-4 w-4" />}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Credit Limit (₹)"
              type="number"
              value={creditLimit}
              onChange={e => setCreditLimit(e.target.value)}
              icon={<CreditCard className="h-4 w-4" />}
            />

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-1.5">
                Customer Group
              </label>
              <select
                value={groupTag}
                onChange={e => setGroupTag(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="Regular">Regular</option>
                <option value="VIP">VIP</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Family">Family</option>
                <option value="New">Newcomer</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => navigate('/customers')}>
              Cancel
            </Button>
            <Button type="submit" fullWidth loading={isSaving} icon={<Save className="h-4 w-4" />}>
              Save Customer
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddCustomer;
