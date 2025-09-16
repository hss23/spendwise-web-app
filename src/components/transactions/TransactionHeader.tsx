
import React from 'react';
import { Calendar } from 'lucide-react';
import BaseHeader from '../ui/BaseHeader';

const TransactionHeader = () => {
  const rightContent = (
    <div className="flex items-center text-sm">
      <Calendar className="h-4 w-4 mr-1" />
      <span className="hidden sm:inline">All Transactions</span>
    </div>
  );

  return (
    <BaseHeader 
      title="Transaction History" 
      backTo="/dashboard" 
      rightContent={rightContent}
    />
  );
};

export default TransactionHeader;
