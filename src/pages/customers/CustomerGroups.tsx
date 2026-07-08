import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Tag, Plus } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const groups = [
  { id: 'g1', name: 'VIP Customers', count: 8, color: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600', tags: ['High Spend', 'Regular'] },
  { id: 'g2', name: 'Regular Buyers', count: 45, color: 'bg-primary/10 text-primary', tags: ['Weekly'] },
  { id: 'g3', name: 'Family Accounts', count: 12, color: 'bg-success/10 text-success', tags: ['Multiple Members'] },
  { id: 'g4', name: 'Credit Risk', count: 6, color: 'bg-danger/10 text-danger', tags: ['Overdue'] },
  { id: 'g5', name: 'Newcomers', count: 18, color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-600', tags: ['New', 'Under 3 months'] },
];

const CustomerGroups: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/customers')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white">Customer Groups</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Segment and manage customer groups</p>
          </div>
        </div>
        <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />}>New Group</Button>
      </div>

      <div className="space-y-3">
        {groups.map(group => (
          <Card key={group.id} variant="interactive" padding="md">
            <div className="flex items-center gap-4">
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${group.color} flex-shrink-0`}>
                <Users className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-bold text-slate-800 dark:text-white">{group.name}</p>
                  <Badge variant="neutral" className="text-2xs">{group.count} customers</Badge>
                </div>
                <div className="flex flex-wrap gap-1">
                  {group.tags.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-0.5 text-2xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md">
                      <Tag className="h-2.5 w-2.5" />{tag}
                    </span>
                  ))}
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => {}}>Send WhatsApp</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CustomerGroups;
