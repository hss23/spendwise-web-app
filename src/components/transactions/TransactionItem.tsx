
import React from 'react';
import { ExpenseData } from '@/components/ExpenseForm';
import { getCurrencySymbol } from '@/utils/CurrencyUtils';
import { CreditCard } from 'lucide-react';
import { getCards } from '@/services/CardService';

interface TransactionItemProps {
  expense: ExpenseData;
  categoryInfo: {
    name: string;
    color: string;
    icon: JSX.Element;
  };
  currencySymbol: string;
  formattedDate: string;
}

const TransactionItem = ({ expense, categoryInfo, currencySymbol, formattedDate }: TransactionItemProps) => {
  // Display original amount and currency if available
  const showOriginalAmount = expense.originalAmount !== undefined && expense.currency !== undefined;
  
  // Get card information if cardId is available
  const cardInfo = React.useMemo(() => {
    if (!expense.cardId) return null;
    
    const cards = getCards();
    return cards.find(card => card.id === expense.cardId);
  }, [expense.cardId]);

  return (
    <div className="p-4 border-b border-spendwise-lightGray/50">
      <div className="flex items-center">
        <div className={`w-10 h-10 rounded-full bg-${categoryInfo.color}/20 flex items-center justify-center mr-3`}>
          {categoryInfo.icon}
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div className="font-medium text-spendwise-darkGray text-left">{categoryInfo.name}</div>
            <div className="font-semibold text-spendwise-danger text-right">
              {currencySymbol}{expense.amount.toFixed(2)}
              {showOriginalAmount && (
                <span className="text-xs text-spendwise-gray ml-1 block">
                  ({getCurrencySymbol(expense.currency!)}{expense.originalAmount!.toFixed(2)})
                </span>
              )}
            </div>
          </div>
          <div className="flex justify-between mt-1 items-start">
            <div className="text-xs text-spendwise-gray text-left flex flex-col">
              <span>{expense.notes || 'No notes'}</span>
              {cardInfo && (
                <span className="mt-1 flex items-center text-spendwise-blue">
                  <CreditCard className="h-3 w-3 mr-1" />
                  {cardInfo.name} (*{cardInfo.lastFourDigits})
                </span>
              )}
            </div>
            <div className="text-xs text-spendwise-gray text-right">
              {formattedDate}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionItem;
