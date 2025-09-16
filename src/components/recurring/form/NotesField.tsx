
import React from 'react';
import { Textarea } from '@/components/ui/textarea';

interface NotesFieldProps {
  notes: string;
  setNotes: (value: string) => void;
}

const NotesField: React.FC<NotesFieldProps> = ({ notes, setNotes }) => {
  return (
    <div className="space-y-2">
      <label htmlFor="notes" className="text-sm font-medium text-spendwise-darkGray text-left block">
        Notes (Optional)
      </label>
      <Textarea
        id="notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Add notes about this recurring expense..."
        className="min-h-[80px]"
      />
    </div>
  );
};

export default NotesField;
