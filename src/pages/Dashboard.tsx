
import React, { useState } from 'react';
import { getCategoryInfo, getCategoryName } from '../utils/categoryUtils';
import { getFeatureLimit, getAdUnlockedCount } from '../services/SubscriptionService';

// Import custom hook for dashboard state
import { useDashboardState } from '../hooks/useDashboardState';

// Import refactored dashboard components
import DashboardHeader from '../components/dashboard/DashboardHeader';
import DashboardQuickActions from '../components/dashboard/DashboardQuickActions';
import DashboardAlerts from '../components/dashboard/DashboardAlerts';
import SpendingBudgetTabs from '../components/dashboard/SpendingBudgetTabs';
import MonthlyBudgetSummary from '../components/dashboard/MonthlyBudgetSummary';
import UpcomingPayments from '../components/dashboard/UpcomingPayments';
import DashboardFooter from '../components/dashboard/DashboardFooter';
import DashboardAds from '../components/dashboard/DashboardAds';
import DashboardSavingsGoal from '../components/dashboard/DashboardSavingsGoal';
import DashboardModals from '../components/dashboard/DashboardModals';
import WatchAdUnlockModal from '../components/WatchAdUnlockModal';

const Dashboard = () => {
  // Use our custom hook to manage all dashboard state
  const {
    currency,
    totalBalance,
    showExpenseForm,
    showBudgetForm,
    spendingData,
    expenses,
    budgets,
    budgetAlerts,
    activeTab,
    upcomingRecurringExpenses,
    activeGoal,
    isPremium,
    totalSpending,
    trialDaysRemaining,
    showUpgradeModal,
    upgradeFeature,
    upgradeLimitReached,
    getCurrencySymbol,
    handleAddExpense,
    handleSetBudget,
    toggleExpenseForm,
    toggleBudgetForm,
    budgetLimitReached,
    setActiveTab,
    showPremiumUpgrade,
    closeUpgradeModal,
    unlockAdditionalBudget,
    unlockAdditionalExpense,
    updateTotalBalance,
    expenseLimitReached,
    adUnlockedBudgets,
    adUnlockedExpenses
  } = useDashboardState();

  // State for ad watching modal
  const [showAdModal, setShowAdModal] = useState(false);
  const [adFeatureType, setAdFeatureType] = useState<'budget' | 'expense' | null>(null);

  const recurringExpensesLimitReached = !isPremium && 
    upcomingRecurringExpenses.length >= getFeatureLimit('maxRecurringExpenses');

  const handleWatchAdForFeature = (featureType: 'budget' | 'expense') => {
    setAdFeatureType(featureType);
    setShowAdModal(true);
  };

  const handleAdUnlockComplete = () => {
    if (adFeatureType === 'budget') {
      unlockAdditionalBudget();
    } else if (adFeatureType === 'expense') {
      unlockAdditionalExpense();
    }
  };

  // Get ad unlock counts
  const adUnlockedBudgetCount = !isPremium ? getAdUnlockedCount('budget') : 0;
  const adUnlockedExpenseCount = !isPremium ? getAdUnlockedCount('expense') : 0;

  return (
    <div className="min-h-screen bg-spendwise-offWhite pb-20 lg:pb-8">
      <DashboardHeader 
        currencySymbol={getCurrencySymbol()} 
        totalBalance={totalBalance}
        onUpdateBalance={updateTotalBalance}
      />
      
      {!isPremium && (adUnlockedBudgets > 0 || adUnlockedExpenses > 0) && (
        <div className="mx-6 my-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex flex-col space-y-1">
            <p className="text-sm text-amber-800 font-medium">
              Ad-unlocked Features
            </p>
            <div className="flex flex-wrap gap-2">
              {adUnlockedBudgets > 0 && (
                <div className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
                  +{adUnlockedBudgets} Budget {adUnlockedBudgets === 1 ? 'Category' : 'Categories'}
                </div>
              )}
              {adUnlockedExpenses > 0 && (
                <div className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
                  +{adUnlockedExpenses} {adUnlockedExpenses === 1 ? 'Expense' : 'Expenses'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {trialDaysRemaining > 0 && (
        <div className="mx-6 my-4 p-3 bg-green-50 border border-green-200 rounded-lg text-center">
          <p className="text-sm font-medium text-green-700">
            Premium trial active: {trialDaysRemaining} days remaining
          </p>
        </div>
      )}
      
      {/* Single column on mobile (unchanged); from `lg` up the primary content
          sits in a wide left column with the at-a-glance cards beside it, so a
          desktop screen shows the whole dashboard without scrolling. Children
          keep their own px-6, which doubles as the column gutter. */}
      <div className="lg:grid lg:grid-cols-3 lg:items-start lg:pt-2">
        <div className="lg:col-span-2">
          <DashboardQuickActions
            toggleBudgetForm={toggleBudgetForm}
            showPremiumUpgrade={showPremiumUpgrade}
            isPremium={isPremium}
          />

          <DashboardAlerts
            budgetAlerts={budgetAlerts}
            currencySymbol={getCurrencySymbol()}
            getCategoryName={getCategoryName}
          />

          <DashboardAds
            isPremium={isPremium}
            position="top"
          />

          <SpendingBudgetTabs
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            spendingData={spendingData}
            totalSpending={totalSpending}
            currencySymbol={getCurrencySymbol()}
            expenses={expenses}
            budgets={budgets}
            toggleExpenseForm={toggleExpenseForm}
            toggleBudgetForm={toggleBudgetForm}
            handleSetBudget={handleSetBudget}
            getCategoryInfo={getCategoryInfo}
            showPremiumUpgrade={showPremiumUpgrade}
            isPremium={isPremium}
            budgetLimitReached={budgetLimitReached}
            expenseLimitReached={expenseLimitReached}
            onWatchAdForBudget={() => handleWatchAdForFeature('budget')}
            onWatchAdForExpense={() => handleWatchAdForFeature('expense')}
            showWatchAdOption={!isPremium}
            adUnlockedBudgetCount={adUnlockedBudgetCount}
            adUnlockedExpenseCount={adUnlockedExpenseCount}
          />

          <DashboardAds
            isPremium={isPremium}
            position="middle"
            budgetLimitReached={budgetLimitReached}
            activeTab={activeTab}
            onWatchAdForFeature={handleWatchAdForFeature}
          />
        </div>

        <div className="lg:col-span-1">
          <DashboardSavingsGoal
            goal={activeGoal}
            currencySymbol={getCurrencySymbol()}
          />

          <MonthlyBudgetSummary
            totalSpending={totalSpending}
            currencySymbol={getCurrencySymbol()}
          />

          <UpcomingPayments
            upcomingRecurringExpenses={upcomingRecurringExpenses}
            currencySymbol={getCurrencySymbol()}
            getCategoryInfo={getCategoryInfo}
            showPremiumUpgrade={showPremiumUpgrade}
            isPremium={isPremium}
            limitReached={recurringExpensesLimitReached}
          />

          <DashboardAds
            isPremium={isPremium}
            position="bottom"
            recurringExpensesLimitReached={recurringExpensesLimitReached}
            onWatchAdForFeature={handleWatchAdForFeature}
          />
        </div>
      </div>

      <DashboardFooter toggleExpenseForm={toggleExpenseForm} />
      
      <DashboardModals
        showExpenseForm={showExpenseForm}
        showBudgetForm={showBudgetForm}
        showUpgradeModal={showUpgradeModal}
        upgradeFeature={upgradeFeature}
        upgradeLimitReached={upgradeLimitReached}
        toggleExpenseForm={toggleExpenseForm}
        toggleBudgetForm={toggleBudgetForm}
        closeUpgradeModal={closeUpgradeModal}
        onAddExpense={handleAddExpense}
        onBudgetSet={handleSetBudget}
        currencySymbol={getCurrencySymbol()}
      />

      {/* Ad Watching Modal */}
      {showAdModal && (
        <WatchAdUnlockModal
          open={showAdModal}
          onClose={() => setShowAdModal(false)}
          onUnlock={handleAdUnlockComplete}
          featureName={adFeatureType === 'budget' ? 'budget category' : 'expense'}
        />
      )}
    </div>
  );
};

export default Dashboard;
