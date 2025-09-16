
import React from 'react';
import { AnimatePresence } from 'framer-motion';
import ExpenseForm from '../ExpenseForm';
import BudgetForm from '../BudgetForm';
import PremiumUpgradeModal from './PremiumUpgradeModal';
import { ExpenseData } from '../ExpenseForm';
import { Budget } from '../../services/BudgetService';

interface DashboardModalsProps {
  showExpenseForm: boolean;
  showBudgetForm: boolean;
  showUpgradeModal?: boolean;
  upgradeFeature?: string;
  upgradeLimitReached?: boolean;
  toggleExpenseForm: () => void;
  toggleBudgetForm: () => void;
  closeUpgradeModal?: () => void;
  onAddExpense: (expenseData: ExpenseData) => void;
  onBudgetSet: (budgets: Budget[]) => void;
  currencySymbol: string;
}

const DashboardModals: React.FC<DashboardModalsProps> = ({
  showExpenseForm,
  showBudgetForm,
  showUpgradeModal = false,
  upgradeFeature,
  upgradeLimitReached = false,
  toggleExpenseForm,
  toggleBudgetForm,
  closeUpgradeModal = () => {},
  onAddExpense,
  onBudgetSet,
  currencySymbol
}) => {
  return (
    <>
      <AnimatePresence>
        {showExpenseForm && (
          <ExpenseForm 
            onClose={toggleExpenseForm} 
            onAddExpense={onAddExpense}
            currencySymbol={currencySymbol}
          />
        )}
        
        {showBudgetForm && (
          <BudgetForm
            onClose={toggleBudgetForm}
            onBudgetSet={onBudgetSet}
            currencySymbol={currencySymbol}
          />
        )}
      </AnimatePresence>
      
      <PremiumUpgradeModal
        isOpen={showUpgradeModal}
        onClose={closeUpgradeModal}
        featureName={upgradeFeature}
        limitReached={upgradeLimitReached}
      />
    </>
  );
};

export default DashboardModals;
