import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, ArrowRight, ArrowLeft, Check, MapPin, Phone, User, Tag } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';

const steps = ['Shop Details', 'Location', 'Preferences'];

const categories = [
  'Grocery / Kirana', 'Fruits & Vegetables', 'Medical / Pharmacy',
  'Bakery & Sweets', 'Dairy & Milk', 'Electronics', 'Clothing & Garments',
  'Hardware & Tools', 'Cosmetics & Beauty', 'Stationery', 'Other Retail'
];

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'हिंदी' },
  { code: 'mr', name: 'मराठी' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'kn', name: 'ಕನ್ನಡ' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'gu', name: 'ગુજરાતી' },
];

const ShopOnboarding: React.FC = () => {
  const navigate = useNavigate();
  const { completeOnboarding, isLoading, error } = useAuthStore();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    ownerName: '',
    phone: '',
    email: '',
    gstNumber: '',
    businessCategory: 'Grocery / Kirana',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    preferredLanguage: 'en',
    currency: 'INR',
    taxInclusive: true,
  });

  const update = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const handleSubmit = async () => {
    try {
      await completeOnboarding({
        ...form,
        logoUrl: undefined
      });
      navigate('/dashboard');
    } catch {
      // shown from store
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-primary text-white shadow-lg mb-3">
            <Store className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">Set Up Your Shop</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">Step {step + 1} of {steps.length}</p>
        </div>

        {/* Step Indicators */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center justify-center h-8 w-8 rounded-full text-xs font-bold transition-all ${
                i < step ? 'bg-success text-white' : i === step ? 'bg-primary text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
              }`}>
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              {i < steps.length - 1 && <div className={`h-0.5 w-10 rounded-full ${i < step ? 'bg-success' : 'bg-slate-200 dark:bg-slate-700'}`} />}
            </React.Fragment>
          ))}
        </div>

        <Card variant="elevated" padding="lg">
          {error && (
            <div className="bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-sm text-danger font-semibold mb-5">
              {error}
            </div>
          )}

          {/* Step 0: Shop Details */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Shop Details</h2>
              <Input label="Shop Name *" placeholder="Gupta Kirana Store" value={form.name} onChange={e => update('name', e.target.value)} icon={<Store className="h-4 w-4" />} />
              <Input label="Owner / Manager Name" placeholder="Your full name" value={form.ownerName} onChange={e => update('ownerName', e.target.value)} icon={<User className="h-4 w-4" />} />
              <Input label="Phone Number *" placeholder="9876543210" type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} icon={<Phone className="h-4 w-4" />} />
              <Input label="GST Number (Optional)" placeholder="22AAAAA0000A1Z5" value={form.gstNumber} onChange={e => update('gstNumber', e.target.value)} icon={<Tag className="h-4 w-4" />} />
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block">Business Category</label>
                <select
                  value={form.businessCategory}
                  onChange={e => update('businessCategory', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
          )}

          {/* Step 1: Location */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Shop Location</h2>
              <Input label="Address Line 1 *" placeholder="Street, Area" value={form.addressLine1} onChange={e => update('addressLine1', e.target.value)} icon={<MapPin className="h-4 w-4" />} />
              <Input label="Address Line 2" placeholder="Landmark, Near..." value={form.addressLine2} onChange={e => update('addressLine2', e.target.value)} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="City *" placeholder="Mumbai" value={form.city} onChange={e => update('city', e.target.value)} />
                <Input label="State *" placeholder="Maharashtra" value={form.state} onChange={e => update('state', e.target.value)} />
              </div>
              <Input label="Pincode *" placeholder="400001" type="number" value={form.pincode} onChange={e => update('pincode', e.target.value)} />
            </div>
          )}

          {/* Step 2: Preferences */}
          {step === 2 && (
            <div className="space-y-5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Preferences</h2>
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 block">Select Language</label>
                <div className="grid grid-cols-2 gap-2">
                  {languages.map(l => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => update('preferredLanguage', l.code)}
                      className={`px-3 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                        form.preferredLanguage === l.code
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary/30'
                      }`}
                    >
                      {l.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">GST Inclusive Pricing</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Prices include GST by default</p>
                </div>
                <button
                  type="button"
                  onClick={() => update('taxInclusive', !form.taxInclusive)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${form.taxInclusive ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${form.taxInclusive ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 gap-4">
            {step > 0 ? (
              <Button variant="outline" onClick={() => setStep(s => s - 1)} icon={<ArrowLeft className="h-4 w-4" />}>
                Back
              </Button>
            ) : <div />}
            {step < steps.length - 1 ? (
              <Button onClick={() => setStep(s => s + 1)} icon={<ArrowRight className="h-4 w-4" />}>
                Continue
              </Button>
            ) : (
              <Button loading={isLoading} onClick={handleSubmit} icon={<Check className="h-4 w-4" />}>
                Launch My Shop
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ShopOnboarding;
