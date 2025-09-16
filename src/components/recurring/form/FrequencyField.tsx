
import React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface FrequencyFieldProps {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  setFrequency: (value: 'daily' | 'weekly' | 'monthly' | 'yearly') => void;
}

const FrequencyField: React.FC<FrequencyFieldProps> = ({ frequency, setFrequency }) => {
  // Frequency options
  const frequencyOptions = [
    { id: 'daily', name: 'Daily' },
    { id: 'weekly', name: 'Weekly' },
    { id: 'monthly', name: 'Monthly' },
    { id: 'yearly', name: 'Yearly' },
  ];

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-spendwise-darkGray text-left block">
        Frequency*
      </label>
      <Select 
        value={frequency} 
        onValueChange={(value: 'daily' | 'weekly' | 'monthly' | 'yearly') => setFrequency(value)} 
        required
      >
        <SelectTrigger>
          <SelectValue placeholder="Select frequency" />
        </SelectTrigger>
        <SelectContent>
          {frequencyOptions.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export default FrequencyField;
