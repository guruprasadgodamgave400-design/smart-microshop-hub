import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Store, MapPin, Phone, Save } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

const AddStore: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [category, setCategory] = useState('Kirana Store');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setIsSaving(false);
    navigate('/stores');
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/stores')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Add New Store Branch</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Expand your business footprint</p>
        </div>
      </div>

      <Card variant="elevated" padding="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Store / Branch Name *"
            placeholder="e.g. Gupta Kirana — Branch 2"
            value={name}
            onChange={e => setName(e.target.value)}
            icon={<Store className="h-4 w-4" />}
            required
          />

          <Input
            label="Store Phone Number"
            placeholder="10-digit mobile number"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            icon={<Phone className="h-4 w-4" />}
          />

          <Input
            label="Address Line"
            placeholder="Shop No, Market, Area"
            value={address}
            onChange={e => setAddress(e.target.value)}
            icon={<MapPin className="h-4 w-4" />}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="City"
              placeholder="e.g. Delhi"
              value={city}
              onChange={e => setCity(e.target.value)}
            />

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="Kirana Store">Kirana / Grocery</option>
                <option value="Supermarket">Supermarket</option>
                <option value="Fruit & Vegetable">Fruit & Vegetable</option>
                <option value="Dairy & Bakery">Dairy & Bakery</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => navigate('/stores')}>
              Cancel
            </Button>
            <Button type="submit" fullWidth loading={isSaving} icon={<Save className="h-4 w-4" />}>
              Create Store Branch
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddStore;
