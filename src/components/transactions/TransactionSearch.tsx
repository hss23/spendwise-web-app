
import React from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface TransactionSearchProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

const TransactionSearch = ({ searchQuery, setSearchQuery }: TransactionSearchProps) => {
  return (
    <div className="relative mb-4">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-spendwise-gray h-5 w-5" />
      <Input
        className="pl-10 pr-4 py-2 bg-white"
        placeholder="Search transactions..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
    </div>
  );
};

export default TransactionSearch;
