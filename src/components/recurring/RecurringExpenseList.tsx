
import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RecurringExpense } from '@/services/RecurringExpenseService';
import RecurringExpenseItem from './RecurringExpenseItem';

interface RecurringExpenseListProps {
  recurringExpenses: RecurringExpense[];
  getCategoryInfo: (categoryId: string) => { name: string; color: string; };
  getCurrencySymbol: () => string;
  onDeleteExpense: (id: string) => void;
  onAddNew: () => void;
}

const RecurringExpenseList: React.FC<RecurringExpenseListProps> = ({
  recurringExpenses,
  getCategoryInfo,
  getCurrencySymbol,
  onDeleteExpense,
  onAddNew,
}) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 overflow-hidden">
      <div className="p-4 border-b border-spendwise-lightGray/50 flex justify-between items-center">
        <h3 className="text-lg font-semibold text-spendwise-darkGray">Recurring Expenses</h3>
        <Button
          onClick={onAddNew}
          variant="ghost"
          size="sm"
          className="text-spendwise-blue hover:text-spendwise-darkBlue hover:bg-spendwise-blue/10"
        >
          <Plus className="w-5 h-5 mr-1" /> Add New
        </Button>
      </div>

      {recurringExpenses.length > 0 ? (
        <motion.div
          className="divide-y divide-spendwise-lightGray/50"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {recurringExpenses.map((expense) => (
            <motion.div key={expense.id} variants={itemVariants}>
              <RecurringExpenseItem
                expense={expense}
                categoryInfo={getCategoryInfo(expense.category)}
                currencySymbol={getCurrencySymbol()}
                onDelete={() => onDeleteExpense(expense.id)}
              />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="p-6 text-center">
          <div className="text-spendwise-gray mb-2">No recurring expenses yet</div>
          <button
            onClick={onAddNew}
            className="text-spendwise-blue text-sm font-medium"
          >
            Add your first recurring expense
          </button>
        </div>
      )}
    </div>
  );
};

export default RecurringExpenseList;
