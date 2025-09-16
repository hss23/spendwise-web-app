
import React from 'react';
import BaseHeader from '@/components/ui/BaseHeader';
import NotificationsPanel from '@/components/NotificationsPanel';

const NotificationsSettings: React.FC = () => {
  return (
    <div className="min-h-screen bg-spendwise-offWhite">
      <BaseHeader 
        title="Notification Settings" 
        backTo="/settings"
        gradient={false}
      />

      <div className="container max-w-4xl mx-auto py-6 px-4">
        <div className="bg-card rounded-lg border shadow-sm p-6">
          <NotificationsPanel />
        </div>
      </div>
    </div>
  );
};

export default NotificationsSettings;
