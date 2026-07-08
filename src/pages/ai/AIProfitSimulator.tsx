import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '../../components/ui/Card';

const generateSimulatedData = (priceMultiplier: number, stockMultiplier: number) => {
  const base = [14600, 18240, 21400, 16800, 24200, 28900, 19600];
  return base.map((v, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    actual: v,
    simulated: Math.round(v * priceMultiplier * stockMultiplier * (0.95 + Math.random() * 0.1)),
  }));
};

const AIProfitSimulator: React.FC = () => {
  const navigate = useNavigate();
  const [priceChange, setPriceChange] = useState(0);
  const [stockChange, setStockChange] = useState(0);
  const [promotionOn, setPromotionOn] = useState(false);

  const priceMultiplier = 1 + (priceChange / 100) * 0.6;
  const stockMultiplier = 1 + (stockChange / 100) * 0.4;
  const promoBoost = promotionOn ? 1.15 : 1;
  const totalMultiplier = priceMultiplier * stockMultiplier * promoBoost;

  const data = generateSimulatedData(priceMultiplier, stockMultiplier * promoBoost);
  const currentRevenue = 143800;
  const simulatedRevenue = Math.round(currentRevenue * totalMultiplier);
  const diff = simulatedRevenue - currentRevenue;

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/ai')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">AI Profit Simulator</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Simulate pricing & stock scenarios</p>
        </div>
      </div>

      {/* Sliders */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-5">Adjust Scenario Parameters</h3>
        <div className="space-y-6">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">Price Change</label>
              <span className={`text-sm font-black ${priceChange >= 0 ? 'text-success' : 'text-danger'}`}>{priceChange > 0 ? '+' : ''}{priceChange}%</span>
            </div>
            <input type="range" min="-20" max="20" value={priceChange} onChange={e => setPriceChange(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none bg-slate-200 dark:bg-slate-700 cursor-pointer accent-primary" />
            <div className="flex justify-between text-xs text-slate-400 mt-1"><span>-20%</span><span>0</span><span>+20%</span></div>
          </div>

          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-slate-600 dark:text-slate-300">Inventory Level</label>
              <span className={`text-sm font-black ${stockChange >= 0 ? 'text-success' : 'text-danger'}`}>{stockChange > 0 ? '+' : ''}{stockChange}%</span>
            </div>
            <input type="range" min="-30" max="50" value={stockChange} onChange={e => setStockChange(Number(e.target.value))}
              className="w-full h-2 rounded-full appearance-none bg-slate-200 dark:bg-slate-700 cursor-pointer accent-primary" />
            <div className="flex justify-between text-xs text-slate-400 mt-1"><span>-30%</span><span>0</span><span>+50%</span></div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
            <div>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Weekend Promotion</p>
              <p className="text-xs text-slate-400 font-medium">+15% estimated customer traffic boost</p>
            </div>
            <button type="button" onClick={() => setPromotionOn(!promotionOn)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${promotionOn ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${promotionOn ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </Card>

      {/* Impact Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Actual Revenue', value: `₹${(currentRevenue/1000).toFixed(1)}k`, color: 'text-slate-700 dark:text-slate-200' },
          { label: 'Simulated Revenue', value: `₹${(simulatedRevenue/1000).toFixed(1)}k`, color: 'text-primary' },
          { label: 'Estimated Change', value: `${diff >= 0 ? '+' : ''}₹${(diff/1000).toFixed(1)}k`, color: diff >= 0 ? 'text-success' : 'text-danger' },
        ].map(s => (
          <Card key={s.label} variant="elevated" padding="sm" className="text-center">
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide mb-1">{s.label}</p>
            <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Simulation Chart */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Revenue Projection (Weekly)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={data}>
            <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }} />
            <Line type="monotone" dataKey="actual" stroke="#94A3B8" strokeWidth={2} strokeDasharray="4 4" dot={false} name="actual" />
            <Line type="monotone" dataKey="simulated" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4, fill: '#2563EB' }} name="simulated" />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-6 mt-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><span className="h-0.5 w-6 border-b-2 border-dashed border-slate-400 inline-block" />Actual</div>
          <div className="flex items-center gap-2 text-xs font-semibold text-primary"><span className="h-0.5 w-6 bg-primary inline-block rounded-full" />Simulated</div>
        </div>
      </Card>
    </div>
  );
};

export default AIProfitSimulator;
