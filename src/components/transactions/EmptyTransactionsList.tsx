
import React from 'react';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyTransactionsListProps {
  clearFilters: () => void;
}

const EmptyTransactionsList = ({ clearFilters }: EmptyTransactionsListProps) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-6 text-center">
      <Search className="w-12 h-12 text-spendwise-gray/50 mx-auto mb-3" />
      <h3 className="text-spendwise-darkGray font-medium mb-1">No transactions found</h3>
      <p className="text-sm text-spendwise-gray mb-3">
        Try adjusting your filters or search query
      </p>
      <Button 
        variant="outline"
        onClick={clearFilters}
      >
        Clear All Filters
      </Button>
    </div>
  );
};

export default EmptyTransactionsList;
