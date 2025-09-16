
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import TabSwitcher from './tabs/TabSwitcher';
import SpendingTab from './tabs/SpendingTab';
import BudgetsTab from './tabs/BudgetsTab';

interface SpendingBudgetTabsProps {
  activeTab: 'spending' | 'budgets';
  setActiveTab: (tab: 'spending' | 'budgets') => void;
  spendingData: any[];
  totalSpending: number;
  currencySymbol: string;
  expenses: any[];
  budgets: any[];
  toggleExpenseForm: () => void;
  toggleBudgetForm: () => void;
  handleSetBudget: (budgets: any[]) => void;
  getCategoryInfo: (categoryId: string) => any;
  showPremiumUpgrade: (featureName?: string, limitReached?: boolean) => void;
  isPremium: boolean;
  budgetLimitReached?: boolean;
  expenseLimitReached?: boolean;
  showWatchAdOption?: boolean;
  onWatchAdForBudget?: () => void;
  onWatchAdForExpense?: () => void;
  adUnlockedBudgetCount?: number;
  adUnlockedExpenseCount?: number;
}

const SpendingBudgetTabs: React.FC<SpendingBudgetTabsProps> = ({
  activeTab,
  setActiveTab,
  spendingData,
  totalSpending,
  currencySymbol,
  expenses,
  budgets,
  toggleExpenseForm,
  toggleBudgetForm,
  handleSetBudget,
  getCategoryInfo,
  showPremiumUpgrade,
  isPremium,
  budgetLimitReached,
  expenseLimitReached,
  showWatchAdOption,
  onWatchAdForBudget,
  onWatchAdForExpense,
  adUnlockedBudgetCount = 0,
  adUnlockedExpenseCount = 0
}) => {
  return (
    <div className="mb-6">
      <TabSwitcher 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />
      
      <AnimatePresence mode="wait">
        {activeTab === 'spending' ? (
          <SpendingTab 
            key="spending-tab"
            spendingData={spendingData}
            totalSpending={totalSpending}
            currencySymbol={currencySymbol}
            expenses={expenses}
            toggleExpenseForm={toggleExpenseForm}
            getCategoryInfo={getCategoryInfo}
            expenseLimitReached={expenseLimitReached}
            showWatchAdOption={showWatchAdOption}
            onWatchAdForExpense={onWatchAdForExpense}
            adUnlockedCount={adUnlockedExpenseCount}
          />
        ) : (
          <BudgetsTab 
            key="budgets-tab"
            budgets={budgets}
            currencySymbol={currencySymbol}
            toggleBudgetForm={toggleBudgetForm}
            handleSetBudget={handleSetBudget}
            limitReached={budgetLimitReached}
            showWatchAdOption={showWatchAdOption}
            onWatchAdForBudget={onWatchAdForBudget}
            adUnlockedCount={adUnlockedBudgetCount}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default SpendingBudgetTabs;
