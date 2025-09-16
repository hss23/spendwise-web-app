import React from 'react';
import { format } from 'date-fns';
import { Trash2, Calendar, CreditCard, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RecurringExpense } from '@/services/RecurringExpenseService';
import { getCurrencySymbol } from '@/utils/CurrencyUtils';

interface RecurringExpenseItemProps {
  expense: RecurringExpense;
  categoryInfo: {
    name: string;
    color: string;
  };
  currencySymbol: string;
  onDelete: () => void;
}

const RecurringExpenseItem: React.FC<RecurringExpenseItemProps> = ({
  expense,
  categoryInfo,
  currencySymbol,
  onDelete,
}) => {
  const getDaysUntilDue = () => {
    const now = new Date();
    const dueDate = new Date(expense.nextDueDate);
    const diffTime = dueDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilDue = getDaysUntilDue();
  const isOverdue = daysUntilDue < 0;
  const isDueToday = daysUntilDue === 0;
  const isUpcoming = daysUntilDue > 0 && daysUntilDue <= expense.reminderDays;

  const getStatusText = () => {
    if (isOverdue) {
      return <span className="text-spendwise-danger">Overdue!</span>;
    }
    if (isDueToday) {
      return <span className="text-spendwise-danger">Due today!</span>;
    }
    if (isUpcoming) {
      return <span className="text-spendwise-warning">Due in {daysUntilDue} days</span>;
    }
    return <span className="text-spendwise-success">Due in {daysUntilDue} days</span>;
  };

  const getFrequencyText = () => {
    switch(expense.frequency) {
      case 'daily': return 'Daily';
      case 'weekly': return 'Weekly';
      case 'monthly': return 'Monthly';
      case 'yearly': return 'Yearly';
      default: return expense.frequency;
    }
  };

  const showOriginalAmount = expense.originalAmount !== undefined && expense.currency !== undefined;

  return (
    <div className="p-4 hover:bg-gray-50">
      <div className="flex justify-between">
        <div>
          <h4 className="font-medium text-spendwise-darkGray">{expense.title}</h4>
          <div className="mt-1 flex items-center text-xs text-spendwise-gray space-x-2">
            <span className="inline-flex items-center">
              <RefreshCw className="w-3 h-3 mr-1" />
              {getFrequencyText()}
            </span>
            <span className="inline-flex items-center">
              <Calendar className="w-3 h-3 mr-1" />
              {format(new Date(expense.nextDueDate), 'MMM d, yyyy')}
            </span>
            <span className="inline-flex items-center">
              <CreditCard className="w-3 h-3 mr-1" />
              {expense.paymentMethod.charAt(0).toUpperCase() + expense.paymentMethod.slice(1)}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="font-semibold text-spendwise-darkGray">
            {currencySymbol}{expense.amount.toFixed(2)}
            {showOriginalAmount && (
              <span className="text-xs text-spendwise-gray ml-1 block">
                ({getCurrencySymbol(expense.currency!)}{expense.originalAmount!.toFixed(2)})
              </span>
            )}
          </div>
          <div className="text-xs mt-1">{getStatusText()}</div>
        </div>
      </div>

      <div className="flex justify-between mt-2">
        <div className="text-xs">
          <span 
            className="inline-block px-2 py-1 rounded-full text-white"
            style={{ backgroundColor: categoryInfo.color }}
          >
            {categoryInfo.name}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          className="text-spendwise-gray hover:text-spendwise-danger p-1 h-auto"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default RecurringExpenseItem;
