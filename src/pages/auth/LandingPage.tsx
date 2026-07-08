import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, Package, Users, BarChart3, Wifi, Shield, Star, ChevronRight, CheckCircle, Zap } from 'lucide-react';
import { Button } from '../../components/ui/Button';

const features = [
  { icon: <Package className="h-6 w-6" />, title: 'Smart Inventory', desc: 'Track stock, expiry dates, and low-stock alerts automatically' },
  { icon: <Users className="h-6 w-6" />, title: 'Customer Credit', desc: 'Digital khata for all customers with payment reminders' },
  { icon: <BarChart3 className="h-6 w-6" />, title: 'AI Analytics', desc: 'Smart insights to grow your business profitably' },
  { icon: <Wifi className="h-6 w-6" />, title: 'Works Offline', desc: 'Full functionality even without internet connectivity' },
  { icon: <Shield className="h-6 w-6" />, title: 'GST Billing', desc: 'Compliant invoices with one click, share via WhatsApp' },
  { icon: <Star className="h-6 w-6" />, title: 'Loyalty Rewards', desc: 'Retain customers with points and personalized offers' },
];

const testimonials = [
  { name: 'Ramesh Gupta', shop: 'Gupta Kirana Store, Delhi', text: 'Mera khata ab digital ho gaya. Bahut asaan hai!' },
  { name: 'Lakshmi Devi', shop: 'Devi Provision Store, Bengaluru', text: 'Offline kaam karta hai, bahut helpful hai dukaan ke liye' },
  { name: 'Ahmed Shaikh', shop: 'Al-Noor Grocery, Mumbai', text: 'Customer credit track karna ab bilkul simple ho gaya' },
];

/* ─── Hero CTA button styles – defined as constants so they are identical
   across every breakpoint and never conflict with Button variant classes. ─── */
const heroPrimaryStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  color: '#2563EB',
  fontWeight: 700,
  boxShadow: '0 8px 24px rgba(37,99,235,0.35)',
  border: 'none',
};

const heroPrimaryHoverClass =
  'transition-all duration-200 hover:scale-[1.02] hover:shadow-2xl active:scale-100';

const heroSecondaryStyle: React.CSSProperties = {
  backgroundColor: 'transparent',
  color: '#FFFFFF',
  fontWeight: 700,
  border: '2px solid rgba(255,255,255,0.75)',
};

/* ─────────────────────────────────────────────────────────────────────────── */

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans">

      {/* ── Nav ──────────────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-700">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-primary text-white">
              <Store className="h-4 w-4" />
            </div>
            <span className="text-base font-black text-slate-800 dark:text-white">Smart Microshop Hub</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Nav ghost button – no contrast issue, dark text on white bg */}
            <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>Login</Button>
            {/* Nav primary button – white bg with primary text explicitly forced */}
            <Button size="sm" onClick={() => navigate('/register')}>Get Started Free</Button>
          </div>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-blue-600 to-indigo-700 text-white pt-16 pb-20 px-6">
        {/* Decorative blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">

          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-sm font-semibold mb-6">
            <Zap className="h-3.5 w-3.5 text-yellow-300" />
            Now with AI Business Advisor
          </div>

          {/* Headline – requirement: highlight "AI-Powered" & "Digital Platform" */}
          <h1 className="text-4xl md:text-6xl font-black leading-tight tracking-tight mb-4">
            <span className="text-yellow-300">AI-Powered</span>{' '}
            <span className="text-yellow-300">Digital Platform</span>
            <br />
            <span className="text-white">for Every Kirana Store</span>
          </h1>

          {/* Subtitle */}
          <p className="text-base md:text-lg text-blue-100 font-medium mb-8 max-w-2xl mx-auto leading-relaxed">
            Manage inventory, billing, customer credit, vendor payments, GST billing, reports, AI business insights,
            and offline operations — all from one intelligent platform built specifically for India's kirana stores.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">

            {/* Primary CTA – white bg, always-visible blue text */}
            <button
              onClick={() => navigate('/register')}
              style={heroPrimaryStyle}
              className={`inline-flex items-center justify-center rounded-xl px-8 py-3.5 text-base ${heroPrimaryHoverClass}`}
            >
              Start Free — No Credit Card
            </button>

            {/* Secondary CTA – transparent bg, white border + text */}
            <button
              onClick={() => navigate('/login')}
              style={heroSecondaryStyle}
              className="inline-flex items-center justify-center rounded-xl px-8 py-3.5 text-base font-bold transition-all duration-200 hover:bg-white hover:text-primary hover:border-white active:scale-100"
            >
              See Demo <ChevronRight className="h-4 w-4 ml-1" />
            </button>

          </div>

          {/* Trust badges */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-blue-200 font-medium">
            {['10,000+ Shops', 'Works Offline', '8 Languages', 'GST Compliant', 'Free to Start'].map(badge => (
              <span key={badge} className="flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-green-400" />
                {badge}
              </span>
            ))}
          </div>

        </div>
      </section>

      {/* ── Features Grid ────────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white mb-4">
              Everything Your Shop Needs
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg font-medium max-w-xl mx-auto">
              Replace 7 manual processes with one smart app
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 group"
              >
                <div className="flex items-center justify-center h-12 w-12 rounded-xl bg-primary/10 text-primary mb-4 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                  {f.icon}
                </div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Pricing ──────────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-white dark:bg-slate-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-black text-slate-800 dark:text-white mb-4">Simple, Honest Pricing</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium mb-12">Start free, upgrade when you need more</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Free',
                price: '₹0',
                period: '/forever',
                features: ['1 Store', '500 Products', 'Basic Billing', 'Customer Credit', 'Offline Sync'],
                cta: 'Get Started',
                highlight: false,
              },
              {
                name: 'Pro',
                price: '₹299',
                period: '/month',
                features: ['3 Stores', 'Unlimited Products', 'GST Billing', 'AI Insights', 'WhatsApp Alerts', 'Priority Support'],
                cta: 'Start Pro Trial',
                highlight: true,
              },
              {
                name: 'Enterprise',
                price: '₹799',
                period: '/month',
                features: ['Unlimited Stores', 'Admin Dashboard', 'Employee Mgmt', 'API Access', 'Custom Reports', 'Dedicated Support'],
                cta: 'Contact Sales',
                highlight: false,
              },
            ].map(plan => (
              <div
                key={plan.name}
                className={`rounded-2xl p-7 border transition-all duration-300 ${
                  plan.highlight
                    ? 'border-primary bg-primary text-white shadow-xl shadow-primary/25 scale-105'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/40 text-slate-800 dark:text-white hover:shadow-md'
                }`}
              >
                <p className={`text-xs font-bold uppercase tracking-widest mb-2 ${plan.highlight ? 'text-blue-200' : 'text-slate-400'}`}>
                  {plan.name}
                </p>
                <div className="flex items-end gap-1 mb-6">
                  <span className="text-4xl font-black">{plan.price}</span>
                  <span className={`text-sm font-medium mb-1 ${plan.highlight ? 'text-blue-200' : 'text-slate-400'}`}>{plan.period}</span>
                </div>
                <ul className="space-y-2.5 mb-8 text-left">
                  {plan.features.map(f => (
                    <li key={f} className={`flex items-center gap-2 text-sm font-medium ${plan.highlight ? 'text-blue-100' : 'text-slate-600 dark:text-slate-300'}`}>
                      <CheckCircle className={`h-4 w-4 flex-shrink-0 ${plan.highlight ? 'text-green-400' : 'text-success'}`} />
                      {f}
                    </li>
                  ))}
                </ul>

                {/* Pricing CTA – inline style guarantees contrast on both highlighted & plain cards */}
                {plan.highlight ? (
                  <button
                    onClick={() => navigate('/register')}
                    style={{ backgroundColor: '#FFFFFF', color: '#2563EB', fontWeight: 700, border: 'none' }}
                    className="w-full inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm transition-all duration-200 hover:bg-blue-50 hover:scale-[1.02] active:scale-100 shadow-md"
                  >
                    {plan.cta}
                  </button>
                ) : (
                  <Button
                    variant="outline"
                    fullWidth
                    onClick={() => navigate('/register')}
                  >
                    {plan.cta}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-black text-center text-slate-800 dark:text-white mb-12">Shop Owners Love It</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow duration-300">
                <div className="flex gap-1 mb-4">
                  {[1, 2, 3, 4, 5].map(s => <Star key={s} className="h-4 w-4 text-yellow-400 fill-yellow-400" />)}
                </div>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed font-medium mb-4">"{t.text}"</p>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{t.name}</p>
                  <p className="text-xs text-slate-400 font-medium">{t.shop}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ───────────────────────────────────────────────────── */}
      <section className="py-20 px-6 bg-gradient-to-r from-primary to-indigo-700 text-white text-center">
        <h2 className="text-3xl md:text-4xl font-black mb-3">Ready to Go Digital?</h2>
        <p className="text-blue-100 font-medium mb-8 text-lg">
          Join 10,000+ shop owners already using Smart Microshop Hub
        </p>
        {/* Bottom primary CTA – same guaranteed-visible style */}
        <button
          onClick={() => navigate('/register')}
          style={{ backgroundColor: '#FFFFFF', color: '#2563EB', fontWeight: 700, border: 'none', boxShadow: '0 8px 24px rgba(37,99,235,0.35)' }}
          className={`inline-flex items-center justify-center rounded-xl px-10 py-3.5 text-base ${heroPrimaryHoverClass}`}
        >
          Start Your Free Shop Today
        </button>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────────── */}
      <footer className="bg-slate-800 text-slate-400 py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-2 text-white font-bold">
            <Store className="h-4 w-4" />
            Smart Microshop Hub
          </div>
          <p>© 2026 Smart Microshop Hub. Made with ❤️ in India.</p>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
