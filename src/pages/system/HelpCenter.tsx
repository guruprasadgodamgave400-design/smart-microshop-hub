import React, { useState } from 'react';
import { HelpCircle, Book, MessageSquare, Video, ChevronDown, ChevronUp, Phone, Mail } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const faqs = [
  { q: 'How does offline mode work?', a: 'All your data is stored locally on your device using IndexedDB. When offline, you can continue billing, adding products, and recording transactions. Everything syncs automatically when you reconnect.' },
  { q: 'How do I print a bill?', a: 'After creating an invoice, click "Print" on the digital receipt page. You can also share it via WhatsApp or download as PDF. For thermal printers, enable ESC/POS in Settings.' },
  { q: 'How do I set up GST for my store?', a: 'Go to Settings → Store Profile and enter your GSTIN. Then set the GST rate for each product in the product form. Bills will automatically calculate and show GST breakdowns.' },
  { q: 'Can multiple employees use the app?', a: 'Yes! Go to Employee Management → Add Employee. Each employee gets their own login with customizable permissions (billing-only, inventory-view, etc.).' },
  { q: 'How do I send WhatsApp bills?', a: 'On the digital receipt page, click the WhatsApp button. The app generates a pre-formatted message with bill details that opens in WhatsApp. Type the customer\'s number or select from contacts.' },
  { q: 'What happens to my data if I uninstall the app?', a: 'Your data is backed up to the cloud automatically every day. You can also create manual backups anytime from the Backup & Restore page. Reinstalling and logging in will restore all your data.' },
];

const HelpCenter: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-primary" /> Help Center
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Guides, FAQs, and support for Smart Microshop Hub</p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon: <Book className="h-5 w-5 text-primary" />, label: 'User Guide', bg: 'bg-primary/10' },
          { icon: <Video className="h-5 w-5 text-danger" />, label: 'Video Tutorials', bg: 'bg-danger/10' },
          { icon: <MessageSquare className="h-5 w-5 text-success" />, label: 'Live Chat', bg: 'bg-success/10' },
          { icon: <Phone className="h-5 w-5 text-warning" />, label: 'Call Support', bg: 'bg-warning/10' },
        ].map(item => (
          <Card key={item.label} variant="interactive" padding="md" className="flex flex-col items-center text-center gap-2">
            <div className={`h-11 w-11 rounded-xl ${item.bg} flex items-center justify-center`}>{item.icon}</div>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{item.label}</p>
          </Card>
        ))}
      </div>

      {/* FAQs */}
      <div>
        <h2 className="text-base font-bold text-slate-800 dark:text-white mb-4">Frequently Asked Questions</h2>
        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <Card key={i} variant="default" padding="none" className="overflow-hidden">
              <button
                className="flex items-center justify-between w-full px-5 py-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200 pr-4">{faq.q}</p>
                {openFaq === i ? <ChevronUp className="h-4 w-4 text-slate-400 flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-slate-400 flex-shrink-0" />}
              </button>
              {openFaq === i && (
                <div className="px-5 pb-5 pt-0">
                  <p className="text-sm text-slate-500 dark:text-slate-400 font-medium leading-relaxed">{faq.a}</p>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Contact Support */}
      <Card variant="elevated" padding="md" className="bg-gradient-to-br from-primary/5 to-indigo-500/5 border-primary/20">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-2">Still need help?</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-4">Our support team is available Mon–Sat, 9 AM – 6 PM IST</p>
        <div className="flex gap-3">
          <Button variant="primary" size="sm" icon={<MessageSquare className="h-3.5 w-3.5" />} fullWidth>Chat on WhatsApp</Button>
          <Button variant="outline" size="sm" icon={<Mail className="h-3.5 w-3.5" />} fullWidth>Email Support</Button>
        </div>
      </Card>
    </div>
  );
};

export default HelpCenter;
