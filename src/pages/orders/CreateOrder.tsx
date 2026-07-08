import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const CreateOrder: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/orders')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors"><ArrowLeft className="h-5 w-5" /></button>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">Create New Order</h1>
      </div>
      <Card variant="elevated" padding="md" className="flex flex-col items-center py-12 text-center">
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-4">Use the Invoice Generator to create a new sale order</p>
        <Button onClick={() => navigate('/billing/new')}>Go to Invoice Generator</Button>
      </Card>
    </div>
  );
};

export default CreateOrder;
