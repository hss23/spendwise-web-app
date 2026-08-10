
import React from 'react';
import { motion } from 'framer-motion';
import { Repeat } from 'lucide-react';
import { ExpenseData } from '@/components/ExpenseForm';
import TransactionItem from './TransactionItem';
import EmptyTransactionsList from './EmptyTransactionsList';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface TransactionListProps {
  filteredExpenses: ExpenseData[];
  getCategoryInfo: (categoryId: string) => any;
  getCurrencySymbol: () => string;
  formatDate: (date: string) => string;
  clearFilters: () => void;
}

const TransactionList = ({ 
  filteredExpenses, 
  getCategoryInfo,
  getCurrencySymbol,
  formatDate,
  clearFilters
}: TransactionListProps) => {
  const navigate = useNavigate();

  return (
    <motion.div
      className="px-6 pb-20 lg:mx-auto lg:max-w-4xl lg:pb-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
    >
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-lg font-semibold text-spendwise-darkGray">
          {filteredExpenses.length} Transaction{filteredExpenses.length !== 1 ? 's' : ''}
        </h2>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center text-spendwise-blue hover:text-spendwise-darkBlue"
          onClick={() => navigate('/recurring-expenses')}
        >
          <Repeat className="mr-1 h-4 w-4" />
          Recurring Expenses
        </Button>
      </div>

      {filteredExpenses.length > 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 overflow-hidden">
          {filteredExpenses.map((expense) => (
            <TransactionItem 
              key={expense.id}
              expense={expense}
              categoryInfo={getCategoryInfo(expense.category)}
              currencySymbol={getCurrencySymbol()}
              formattedDate={formatDate(typeof expense.date === 'string' ? expense.date : new Date(expense.date).toISOString())}
            />
          ))}
        </div>
      ) : (
        <EmptyTransactionsList clearFilters={clearFilters} />
      )}
    </motion.div>
  );
};

export default TransactionList;
