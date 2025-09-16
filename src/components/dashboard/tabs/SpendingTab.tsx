
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Video } from 'lucide-react';
import SpendingChart from '../../SpendingChart';
import { Badge } from '@/components/ui/badge';

interface SpendingTabProps {
  spendingData: any[];
  totalSpending: number;
  currencySymbol: string;
  expenses: any[];
  toggleExpenseForm: () => void;
  getCategoryInfo: (categoryId: string) => any;
  expenseLimitReached?: boolean;
  showWatchAdOption?: boolean;
  onWatchAdForExpense?: () => void;
  adUnlockedCount?: number;
}

const SpendingTab: React.FC<SpendingTabProps> = ({
  spendingData,
  totalSpending,
  currencySymbol,
  expenses,
  toggleExpenseForm,
  getCategoryInfo,
  expenseLimitReached,
  showWatchAdOption,
  onWatchAdForExpense,
  adUnlockedCount = 0
}) => {
  return (
    <motion.div 
      key="spending"
      className="px-6 mb-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-lg font-semibold text-spendwise-darkGray mb-3">Spending by Category</h2>
      
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4">
        <SpendingChart data={spendingData} />
        <div className="text-center mt-2 text-sm text-spendwise-gray">
          Total Spent: {currencySymbol}{totalSpending.toFixed(2)}
        </div>
      </div>
      
      <RecentExpensesList 
        expenses={expenses}
        currencySymbol={currencySymbol}
        getCategoryInfo={getCategoryInfo}
        toggleExpenseForm={toggleExpenseForm}
        expenseLimitReached={expenseLimitReached}
        showWatchAdOption={showWatchAdOption}
        onWatchAdForExpense={onWatchAdForExpense}
        adUnlockedCount={adUnlockedCount}
      />
    </motion.div>
  );
};

interface RecentExpensesListProps {
  expenses: any[];
  currencySymbol: string;
  getCategoryInfo: (categoryId: string) => any;
  toggleExpenseForm: () => void;
  expenseLimitReached?: boolean;
  showWatchAdOption?: boolean;
  onWatchAdForExpense?: () => void;
  adUnlockedCount?: number;
}

const RecentExpensesList: React.FC<RecentExpensesListProps> = ({
  expenses,
  currencySymbol,
  getCategoryInfo,
  toggleExpenseForm,
  expenseLimitReached,
  showWatchAdOption,
  onWatchAdForExpense,
  adUnlockedCount = 0
}) => {
  return (
    <motion.div 
      className="mt-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.45, duration: 0.4 }}
    >
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center">
          <h2 className="text-lg font-semibold text-spendwise-darkGray">Recent Expenses</h2>
          {adUnlockedCount > 0 && (
            <Badge variant="outline" className="ml-2 bg-blue-50 text-blue-700 border-blue-200 text-xs">
              +{adUnlockedCount} Unlocked
            </Badge>
          )}
        </div>
        <div className="flex space-x-2 items-center">
          {showWatchAdOption && expenseLimitReached && onWatchAdForExpense && (
            <button
              onClick={onWatchAdForExpense}
              className="text-blue-600 text-sm font-medium flex items-center"
            >
              <Video className="w-3 h-3 mr-1" />
              Unlock
            </button>
          )}
          <Link 
            to="/transaction-history"
            className="text-spendwise-blue text-sm font-medium"
          >
            View all
          </Link>
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 overflow-hidden">
        {expenses.length > 0 ? (
          expenses.slice(0, 3).map((expense) => {
            const categoryInfo = getCategoryInfo(expense.category);
            
            return (
              <div key={expense.id} className="p-4 border-b border-spendwise-lightGray/50">
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-full bg-${categoryInfo.color}/20 flex items-center justify-center mr-3`}>
                    {categoryInfo.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div className="font-medium text-spendwise-darkGray">{categoryInfo.name}</div>
                      <div className="font-semibold text-spendwise-danger">
                        {currencySymbol}{expense.amount.toFixed(2)}
                      </div>
                    </div>
                    <div className="flex justify-between mt-1">
                      <div className="text-xs text-spendwise-gray">
                        {expense.notes ? (
                          expense.notes.length > 20 ? expense.notes.substring(0, 20) + '...' : expense.notes
                        ) : 'No notes'}
                      </div>
                      <div className="text-xs text-spendwise-gray">
                        {format(new Date(expense.date), 'MMM d')}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-6 text-center">
            <div className="text-spendwise-gray mb-2">No expenses yet</div>
            <button 
              onClick={toggleExpenseForm}
              className="text-spendwise-blue text-sm font-medium"
            >
              Add your first expense
            </button>
          </div>
        )}
        
        {expenses.length > 0 && (
          <div className="p-3 text-center">
            <Link 
              to="/transaction-history"
              className="text-spendwise-blue text-sm font-medium"
            >
              View all expenses
            </Link>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default SpendingTab;
