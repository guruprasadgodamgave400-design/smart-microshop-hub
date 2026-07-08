import React, { useState } from 'react';
import { Plus, Users, Shield, IndianRupee, Clock, ChevronRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const employees = [
  { id: 'e1', name: 'Ravi Kumar', role: 'Sales Staff', shift: 'Morning (7-2)', salary: 12000, status: 'active', permissions: ['billing', 'inventory_view'] },
  { id: 'e2', name: 'Sunita Devi', role: 'Cashier', shift: 'Evening (2-9)', salary: 10000, status: 'active', permissions: ['billing', 'cash_view'] },
  { id: 'e3', name: 'Manoj Singh', role: 'Delivery Boy', shift: 'Full Day', salary: 8000, status: 'active', permissions: ['orders_view'] },
  { id: 'e4', name: 'Anjali Sharma', role: 'Store Manager', shift: 'Full Day', salary: 18000, status: 'active', permissions: ['billing', 'inventory', 'reports', 'customers'] },
];

const roleColors = {
  'Store Manager': 'primary',
  'Sales Staff': 'info',
  'Cashier': 'success',
  'Delivery Boy': 'warning',
} as const;

const EmployeeManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'employees' | 'attendance' | 'payroll' | 'permissions'>('employees');

  const totalSalary = employees.reduce((a, e) => a + e.salary, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Employee Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{employees.length} staff · ₹{totalSalary.toLocaleString()} monthly payroll</p>
        </div>
        <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />}>Add Employee</Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Staff', value: employees.length.toString(), icon: <Users className="h-4.5 w-4.5 text-primary" />, bg: 'bg-primary/10' },
          { label: 'Monthly Payroll', value: `₹${totalSalary.toLocaleString()}`, icon: <IndianRupee className="h-4.5 w-4.5 text-success" />, bg: 'bg-success/10' },
          { label: 'On Shift Today', value: '3', icon: <Clock className="h-4.5 w-4.5 text-warning" />, bg: 'bg-warning/10' },
        ].map(s => (
          <Card key={s.label} variant="elevated" padding="md">
            <div className={`h-9 w-9 rounded-xl ${s.bg} flex items-center justify-center mb-2`}>{s.icon}</div>
            <p className="text-xl font-black text-slate-800 dark:text-white">{s.value}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {(['employees', 'attendance', 'payroll', 'permissions'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'employees' && (
        <div className="space-y-3">
          {employees.map(emp => (
            <Card key={emp.id} variant="interactive" padding="md">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center text-primary font-black text-base flex-shrink-0">
                  {emp.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-800 dark:text-white">{emp.name}</p>
                    <Badge variant={roleColors[emp.role as keyof typeof roleColors] || 'neutral'} className="text-2xs">{emp.role}</Badge>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                      <Clock className="h-3 w-3" />{emp.shift}
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-base font-black text-slate-800 dark:text-white">₹{emp.salary.toLocaleString()}</p>
                  <Badge variant={emp.status === 'active' ? 'success' : 'danger'} className="text-2xs capitalize">{emp.status}</Badge>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'permissions' && (
        <div className="space-y-4">
          {employees.map(emp => (
            <Card key={emp.id} variant="elevated" padding="md">
              <div className="flex items-center gap-3 mb-4">
                <Shield className="h-4.5 w-4.5 text-primary" />
                <div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{emp.name}</p>
                  <p className="text-xs text-slate-400 font-medium">{emp.role}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {['billing', 'inventory', 'inventory_view', 'customers', 'reports', 'cash_view', 'orders_view'].map(perm => (
                  <button key={perm} type="button"
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${emp.permissions.includes(perm) ? 'bg-success/10 border-success/30 text-success' : 'border-slate-200 dark:border-slate-700 text-slate-400'}`}>
                    {perm.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {(activeTab === 'attendance' || activeTab === 'payroll') && (
        <Card variant="elevated" padding="md" className="flex flex-col items-center py-12 text-center">
          <Users className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
          <p className="text-sm font-medium text-slate-400">{activeTab === 'attendance' ? 'Attendance tracking' : 'Payroll processing'} coming soon</p>
        </Card>
      )}
    </div>
  );
};

export default EmployeeManagement;
