
import React, { useState, useEffect } from 'react';
import { BellRing, CalendarClock, CreditCard, AlertTriangle, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from './ui/switch';
import { Button } from './ui/button';
import { Separator } from './ui/separator';

// Notification settings interface
interface NotificationSettings {
  spendingAlerts: boolean;
  budgetReminders: boolean;
  upcomingBills: boolean;
  goalUpdates: boolean;
}

// Default settings
const defaultSettings: NotificationSettings = {
  spendingAlerts: true,
  budgetReminders: true,
  upcomingBills: true,
  goalUpdates: true,
};

// Get notification settings from localStorage
export const getNotificationSettings = (): NotificationSettings => {
  const savedSettings = localStorage.getItem('spendwise-notification-settings');
  return savedSettings ? JSON.parse(savedSettings) : defaultSettings;
};

const NotificationsPanel: React.FC = () => {
  const [settings, setSettings] = useState<NotificationSettings>(defaultSettings);
  
  useEffect(() => {
    // Load saved settings
    const savedSettings = localStorage.getItem('spendwise-notification-settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);
  
  const handleToggle = (setting: keyof NotificationSettings) => {
    setSettings(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
  };
  
  const saveSettings = () => {
    localStorage.setItem('spendwise-notification-settings', JSON.stringify(settings));
    toast.success('Notification settings saved');
  };
  
  return (
    <div className="space-y-6">
      <div className="space-y-5">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="mt-0.5">
              <AlertTriangle className="h-5 w-5 text-spendwise-warning" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Spending Alerts</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Get notified when you're close to your budget limits
              </p>
            </div>
          </div>
          <Switch
            checked={settings.spendingAlerts}
            onCheckedChange={() => handleToggle('spendingAlerts')}
          />
        </div>
        
        <Separator />
        
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="mt-0.5">
              <Wallet className="h-5 w-5 text-spendwise-blue" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Budget Reminders</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Monthly reminders to set and review your budgets
              </p>
            </div>
          </div>
          <Switch
            checked={settings.budgetReminders}
            onCheckedChange={() => handleToggle('budgetReminders')}
          />
        </div>
        
        <Separator />
        
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="mt-0.5">
              <CreditCard className="h-5 w-5 text-spendwise-success" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Upcoming Bills</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Alerts for upcoming recurring expenses and bills
              </p>
            </div>
          </div>
          <Switch
            checked={settings.upcomingBills}
            onCheckedChange={() => handleToggle('upcomingBills')}
          />
        </div>
        
        <Separator />
        
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="mt-0.5">
              <CalendarClock className="h-5 w-5 text-spendwise-purple" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Goal Updates</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Progress updates on your savings goals
              </p>
            </div>
          </div>
          <Switch
            checked={settings.goalUpdates}
            onCheckedChange={() => handleToggle('goalUpdates')}
          />
        </div>
      </div>
      
      <Button
        onClick={saveSettings}
        className="w-full mt-6 bg-spendwise-blue hover:bg-spendwise-darkBlue"
      >
        Save Notification Settings
      </Button>
    </div>
  );
};

export default NotificationsPanel;
