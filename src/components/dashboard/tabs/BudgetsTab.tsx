
import React from 'react';
import { motion } from 'framer-motion';
import { Plus, PieChart, Video } from 'lucide-react';
import BudgetList from '../../BudgetList';
import { Budget } from '../../../services/BudgetService';
import { Badge } from '@/components/ui/badge';

interface BudgetsTabProps {
  budgets: Budget[];
  currencySymbol: string;
  toggleBudgetForm: () => void;
  handleSetBudget: (budgets: Budget[]) => void;
  limitReached?: boolean;
  showWatchAdOption?: boolean;
  onWatchAdForBudget?: () => void;
  adUnlockedCount?: number;
}

const BudgetsTab: React.FC<BudgetsTabProps> = ({
  budgets,
  currencySymbol,
  toggleBudgetForm,
  handleSetBudget,
  limitReached,
  showWatchAdOption,
  onWatchAdForBudget,
  adUnlockedCount = 0
}) => {
  return (
    <motion.div 
      key="budgets"
      className="px-6 mb-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center">
          <h2 className="text-lg font-semibold text-spendwise-darkGray">Category Budgets</h2>
          {adUnlockedCount > 0 && (
            <Badge variant="outline" className="ml-2 bg-amber-50 text-amber-700 border-amber-200 text-xs">
              +{adUnlockedCount} Unlocked
            </Badge>
          )}
        </div>
        <div className="flex space-x-2">
          {showWatchAdOption && limitReached && onWatchAdForBudget && (
            <button
              onClick={onWatchAdForBudget}
              className="text-amber-600 text-sm font-medium flex items-center"
            >
              <Video className="w-3 h-3 mr-1" />
              Unlock
            </button>
          )}
          <button 
            onClick={toggleBudgetForm}
            className="text-spendwise-blue text-sm font-medium flex items-center"
            disabled={limitReached}
          >
            <Plus className="w-4 h-4 mr-1" />
            Add
          </button>
        </div>
      </div>
      
      <BudgetList 
        budgets={budgets} 
        currencySymbol={currencySymbol}
        onBudgetDeleted={handleSetBudget}
        limit={3}
      />
      
      {budgets.length === 0 && (
        <motion.div 
          className="mt-4 bg-spendwise-blue/5 rounded-xl p-6 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <PieChart className="w-12 h-12 text-spendwise-blue/50 mx-auto mb-3" />
          <h3 className="text-spendwise-darkGray font-medium mb-1">Set Your First Budget</h3>
          <p className="text-sm text-spendwise-gray mb-3">
            Start by setting a budget for your most common expense category
          </p>
          <button
            onClick={toggleBudgetForm}
            className="bg-spendwise-blue text-white py-2 px-4 rounded-md text-sm font-medium"
          >
            Set a Budget
          </button>
        </motion.div>
      )}
    </motion.div>
  );
};

export default BudgetsTab;
