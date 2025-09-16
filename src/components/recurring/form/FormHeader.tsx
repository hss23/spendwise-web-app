
import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FormHeaderProps {
  onClose: () => void;
}

const FormHeader: React.FC<FormHeaderProps> = ({ onClose }) => {
  return (
    <div className="flex justify-between items-center mb-5">
      <h2 className="text-xl font-bold text-spendwise-darkGray">Add Recurring Expense</h2>
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={onClose}
        className="h-9 w-9 rounded-full"
      >
        <X className="h-5 w-5" />
      </Button>
    </div>
  );
};

export default FormHeader;
