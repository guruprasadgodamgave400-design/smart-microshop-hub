import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar as CalendarIcon } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const scheduledOrders = [
  { date: '2026-07-08', customer: 'Ramesh Kumar', time: '10:00 AM', items: 8, amount: 2400 },
  { date: '2026-07-09', customer: 'Priya Sharma', time: '02:00 PM', items: 5, amount: 1200 },
  { date: '2026-07-10', customer: 'Ahmed Sheikh', time: '11:00 AM', items: 12, amount: 3600 },
];

const OrderCalendar: React.FC = () => {
  const navigate = useNavigate();
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).getDay();
  const days = Array.from({ length: firstDay + daysInMonth }, (_, i) => i < firstDay ? null : i - firstDay + 1);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/orders')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors"><ArrowLeft className="h-5 w-5" /></button>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">Order Calendar</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar Grid */}
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-2 mb-4">
            <CalendarIcon className="h-4.5 w-4.5 text-primary" />
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">{today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h3>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {['S','M','T','W','T','F','S'].map(d => <div key={d} className="text-xs font-bold text-slate-400 py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((day, i) => (
              <div key={i} className={`aspect-square flex flex-col items-center justify-center rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                day === today.getDate() ? 'bg-primary text-white font-black' :
                day ? 'hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300' :
                ''
              }`}>
                {day}
                {day && [8, 9, 10].includes(day) && <span className="h-1 w-1 rounded-full bg-warning mt-0.5" />}
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Deliveries */}
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Upcoming Deliveries</h3>
          <div className="space-y-3">
            {scheduledOrders.map((o, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-primary/5 dark:hover:bg-primary/10 transition-colors cursor-pointer">
                <div className="flex flex-col items-center justify-center h-11 w-11 rounded-xl bg-primary/10 flex-shrink-0">
                  <span className="text-sm font-black text-primary">{new Date(o.date).getDate()}</span>
                  <span className="text-2xs font-bold text-primary/70">{new Date(o.date).toLocaleDateString('en-IN', { month: 'short' })}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{o.customer}</p>
                  <p className="text-xs text-slate-400 font-medium">{o.time} · {o.items} items</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-800 dark:text-white">₹{o.amount.toLocaleString()}</p>
                  <Badge variant="warning" className="text-2xs">Scheduled</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default OrderCalendar;
