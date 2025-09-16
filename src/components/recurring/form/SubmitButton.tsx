
import React from 'react';
import { Repeat } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface SubmitButtonProps {
  isSubmitting?: boolean;
}

const SubmitButton: React.FC<SubmitButtonProps> = ({ isSubmitting = false }) => {
  return (
    <Button 
      type="submit" 
      className="w-full bg-spendwise-blue hover:bg-spendwise-darkBlue"
      disabled={isSubmitting}
    >
      <Repeat className="mr-2 h-4 w-4" /> Save Recurring Expense
    </Button>
  );
};

export default SubmitButton;
