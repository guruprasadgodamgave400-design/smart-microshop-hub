import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

const ProfileSetup: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="w-full max-w-md">
        <Card variant="elevated" padding="lg">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Complete Your Profile</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 font-medium">Personalize your experience</p>
          <Button fullWidth onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </Card>
      </div>
    </div>
  );
};

export default ProfileSetup;
