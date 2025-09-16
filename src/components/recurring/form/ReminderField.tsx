
import React from 'react';
import { Bell } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface ReminderFieldProps {
  reminderDays: string;
  handleReminderDaysChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const ReminderField: React.FC<ReminderFieldProps> = ({ 
  reminderDays, 
  handleReminderDaysChange 
}) => {
  return (
    <div className="space-y-2">
      <label htmlFor="reminderDays" className="text-sm font-medium text-spendwise-darkGray text-left block">
        Remind Me (Days Before Due)
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-spendwise-gray">
          <Bell className="h-4 w-4" />
        </span>
        <Input
          id="reminderDays"
          type="text"
          value={reminderDays}
          onChange={handleReminderDaysChange}
          className="pl-8"
          placeholder="3"
        />
      </div>
    </div>
  );
};

export default ReminderField;
