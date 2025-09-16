
import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, CalendarClock, Plus, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getFeatureLimit } from '@/services/SubscriptionService';

interface UpcomingPaymentsProps {
  upcomingRecurringExpenses: any[];
  currencySymbol: string;
  getCategoryInfo: (category: string) => { color: string; icon: JSX.Element };
  showPremiumUpgrade?: (featureName?: string, limitReached?: boolean) => void;
  isPremium?: boolean;
  limitReached?: boolean;
}

const UpcomingPayments: React.FC<UpcomingPaymentsProps> = ({ 
  upcomingRecurringExpenses, 
  currencySymbol,
  getCategoryInfo,
  showPremiumUpgrade = () => {},
  isPremium = false,
  limitReached = false
}) => {
  const handleAddRecurring = (e: React.MouseEvent) => {
    if (limitReached) {
      e.preventDefault();
      showPremiumUpgrade('recurring expenses', true);
    }
  };
  
  return (
    <div className="px-6 mb-6">
      <motion.div 
        className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 overflow-hidden"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <div className="px-4 py-3 border-b border-spendwise-lightGray/50 flex justify-between items-center">
          <div className="flex items-center">
            <CalendarClock className="w-5 h-5 text-spendwise-darkGray mr-2" />
            <h3 className="font-semibold text-spendwise-darkGray">Upcoming Payments</h3>
          </div>
          <Link 
            to="/recurring-expenses"
            className="text-spendwise-blue text-sm font-medium flex items-center"
            onClick={handleAddRecurring}
          >
            {limitReached ? (
              <>
                <Lock className="w-3.5 h-3.5 mr-1" />
                Upgrade
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add
              </>
            )}
          </Link>
        </div>
        
        <div className="divide-y divide-spendwise-lightGray/30">
          {upcomingRecurringExpenses.length > 0 ? (
            upcomingRecurringExpenses.slice(0, 3).map((expense, index) => {
              const categoryInfo = getCategoryInfo(expense.category);
              return (
                <div key={index} className="flex items-center justify-between p-3">
                  <div className="flex items-center">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center mr-3"
                      style={{ backgroundColor: `${categoryInfo.color}20` }}
                    >
                      <span style={{ color: categoryInfo.color }}>{categoryInfo.icon}</span>
                    </div>
                    <div>
                      <h4 className="font-medium text-spendwise-darkGray">{expense.title}</h4>
                      <p className="text-xs text-spendwise-gray">
                        Due {expense.dueDate} • {expense.frequency}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <span className="font-medium text-spendwise-darkGray mr-2">
                      {currencySymbol}{expense.amount.toFixed(2)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-spendwise-gray" />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-4 text-center">
              <p className="text-spendwise-gray">No upcoming payments</p>
              <Link 
                to="/recurring-expenses" 
                className="text-spendwise-blue text-sm font-medium block mt-1"
              >
                Add recurring expense
              </Link>
            </div>
          )}
        </div>
        
        {upcomingRecurringExpenses.length > 0 && (
          <Link 
            to="/recurring-expenses"
            className="block border-t border-spendwise-lightGray/50 p-3 text-center text-spendwise-blue font-medium"
          >
            View all recurring expenses
          </Link>
        )}
        
        {!isPremium && upcomingRecurringExpenses.length >= 1 && (
          <div className="border-t border-spendwise-lightGray/50 p-3 bg-primary/5 text-center text-sm">
            <span className="text-spendwise-gray">
              Free plan: {upcomingRecurringExpenses.length}/{getFeatureLimit('maxRecurringExpenses')} recurring expenses
            </span>
            {limitReached && (
              <button 
                className="ml-2 text-primary font-medium"
                onClick={() => showPremiumUpgrade('recurring expenses', true)}
              >
                Upgrade for unlimited
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default UpcomingPayments;
