import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Phone, Save, Shield, Clock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

const roles = ['Sales Staff', 'Cashier', 'Store Manager', 'Delivery Boy', 'Inventory Clerk'];

const AddEmployee: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Sales Staff');
  const [shift, setShift] = useState('Morning (7-2)');
  const [salary, setSalary] = useState('10000');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    setIsSaving(true);
    await new Promise(r => setTimeout(r, 600));
    setIsSaving(false);
    navigate('/employees');
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/employees')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Add New Employee</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Create staff account with role permissions</p>
        </div>
      </div>

      <Card variant="elevated" padding="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Employee Name *"
            placeholder="e.g. Ravi Kumar"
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-1.5">
                Role *
              </label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {roles.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <Input
              label="Monthly Salary (₹)"
              type="number"
              value={salary}
              onChange={e => setSalary(e.target.value)}
            />
          </div>

          <Input
            label="Shift Schedule"
            placeholder="e.g. Morning (7 AM - 2 PM)"
            value={shift}
            onChange={e => setShift(e.target.value)}
            icon={<Clock className="h-4 w-4" />}
          />

          <div className="pt-3 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => navigate('/employees')}>
              Cancel
            </Button>
            <Button type="submit" fullWidth loading={isSaving} icon={<Save className="h-4 w-4" />}>
              Save Employee
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddEmployee;
