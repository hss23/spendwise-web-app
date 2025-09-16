
import React from 'react';
import { Input } from '@/components/ui/input';

interface TitleFieldProps {
  title: string;
  setTitle: (value: string) => void;
}

const TitleField: React.FC<TitleFieldProps> = ({ title, setTitle }) => {
  return (
    <div className="space-y-2">
      <label htmlFor="title" className="text-sm font-medium text-spendwise-darkGray text-left block">
        Title*
      </label>
      <Input
        id="title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g., Netflix Subscription"
        required
      />
    </div>
  );
};

export default TitleField;
