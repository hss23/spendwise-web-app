import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { ExpenseData } from '../components/ExpenseForm';
import { Budget } from '../services/BudgetService';
import { updateSpendingData, checkAllBudgets } from '../services/ExpenseService';
import { useExpenses, useAddExpense } from './api/useExpenses';
import { useBudgets, useSaveBudget } from './api/useBudgets';
import { useUpcomingRecurringExpenses } from './api/useRecurringExpenses';
import { useActiveGoal } from './api/useGoals';
import {
  hasPremiumAccess,
  getFeatureLimit,
  checkSubscriptionStatus,
  getTrialDaysRemaining,
  unlockThroughAd,
  getAdUnlockedCount
} from '../services/SubscriptionService';

export const useDashboardState = () => {
  const [currency, setCurrency] = useState('USD');
  const [totalBalance, setTotalBalance] = useState(2750.00);
  const [showExpenseForm, setShowExpenseForm] = useState(false);

  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'spending' | 'budgets'>('spending');
  const isPremium = hasPremiumAccess();

  // Server state
  const { expenses, isLoading: expensesLoading } = useExpenses();
  const { budgets, isLoading: budgetsLoading } = useBudgets();
  const { upcoming: upcomingRecurringExpenses } = useUpcomingRecurringExpenses();
  const { activeGoal } = useActiveGoal();
  const addExpenseMutation = useAddExpense();
  const saveBudgetMutation = useSaveBudget();

  // Premium upgrade modal state
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeFeature, setUpgradeFeature] = useState<string | undefined>(undefined);
  const [upgradeLimitReached, setUpgradeLimitReached] = useState(false);

  // Ad-unlocked additional items (now managed by SubscriptionService)
  const [adUnlockedBudgets, setAdUnlockedBudgets] = useState<number>(0);
  const [adUnlockedExpenses, setAdUnlockedExpenses] = useState<number>(0);

  // Trial days if on trial
  const [trialDaysRemaining, setTrialDaysRemaining] = useState(0);

  useEffect(() => {
    const savedCurrency = localStorage.getItem('spendwise-currency') || 'USD';
    setCurrency(savedCurrency);

    const savedBalance = localStorage.getItem('spendwise-total-balance');
    if (savedBalance) {
      setTotalBalance(parseFloat(savedBalance));
    }

    // Get ad unlocks from SubscriptionService
    setAdUnlockedBudgets(getAdUnlockedCount('budget'));
    setAdUnlockedExpenses(getAdUnlockedCount('expense'));

    // Show welcome message based on subscription status
    const status = checkSubscriptionStatus();
    if (status.plan === 'premium-trial') {
      const days = getTrialDaysRemaining();
      setTrialDaysRemaining(days);

      if (days > 0) {
        toast.success(`Welcome to your Premium trial!`, {
          description: `You have ${days} days remaining of full access.`
        });
      }
    } else {
      toast.success('Welcome to your dashboard!', {
        description: 'Track your expenses and manage your budget with ease.'
      });
    }
  }, []);

  useEffect(() => {
    const handleSubscriptionChange = () => {
      setActiveTab(prev => prev);

      // Update values that might have changed
      const days = getTrialDaysRemaining();
      setTrialDaysRemaining(days);

      // Update ad unlock counts
      setAdUnlockedBudgets(getAdUnlockedCount('budget'));
      setAdUnlockedExpenses(getAdUnlockedCount('expense'));
    };

    window.addEventListener('subscription-updated', handleSubscriptionChange);

    return () => {
      window.removeEventListener('subscription-updated', handleSubscriptionChange);
    };
  }, []);

  // Derived from server state - recomputes whenever expenses or budgets change,
  // which replaces the old 'budget-updated' CustomEvent refresh dance.
  const spendingData = useMemo(() => updateSpendingData(expenses), [expenses]);

  const budgetAlerts = useMemo(
    () => checkAllBudgets(expenses, budgets).filter(alert => alert.percentage >= 80),
    [expenses, budgets],
  );

  const getCurrencySymbol = () => {
    const currencyCode = currency;
    const symbols: Record<string, string> = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'JPY': '¥',
      'INR': '₹',
      'CAD': 'C$',
      'AUD': 'A$',
      'CHF': '₣',
      'CNY': '¥',
    };
    return symbols[currencyCode] || '$';
  };

  const totalSpending = spendingData.reduce((sum, item) => sum + item.value, 0);

  const handleAddExpense = (expenseData: ExpenseData) => {
    // Check expense limit before adding
    if (!isPremium &&
        expenses.length >= getFeatureLimit('maxExpenses') + adUnlockedExpenses) {
      showPremiumUpgrade('expenses', true);
      return;
    }

    addExpenseMutation.mutate(expenseData);
  };

  const handleSetBudget = (budget: Budget) => {
    saveBudgetMutation.mutate(budget);
  };

  const toggleExpenseForm = () => {
    // Check if expense limit is reached
    if (!isPremium &&
        expenses.length >= getFeatureLimit('maxExpenses') + adUnlockedExpenses) {
      showPremiumUpgrade('expenses', true);
      return;
    }

    setShowExpenseForm(!showExpenseForm);
  };

  const toggleBudgetForm = () => {
    // Check if budget limit is reached for free users
    if (!isPremium && budgets.length >= getFeatureLimit('maxBudgetCategories') + adUnlockedBudgets) {
      // Show upgrade modal instead of budget form
      showPremiumUpgrade('budget categories', true);
      return;
    }

    setShowBudgetForm(!showBudgetForm);
  };

  const budgetLimitReached = !isPremium &&
    budgets.length >= getFeatureLimit('maxBudgetCategories') + adUnlockedBudgets;

  const expenseLimitReached = !isPremium &&
    expenses.length >= getFeatureLimit('maxExpenses') + adUnlockedExpenses;

  // Method to show premium upgrade modal
  const showPremiumUpgrade = (featureName?: string, limitReached: boolean = false) => {
    setUpgradeFeature(featureName);
    setUpgradeLimitReached(limitReached);
    setShowUpgradeModal(true);
  };

  // Method to close premium upgrade modal
  const closeUpgradeModal = () => {
    setShowUpgradeModal(false);
  };

  // Unlock additional budget through ad watching
  const unlockAdditionalBudget = () => {
    if (unlockThroughAd('budget')) {
      setAdUnlockedBudgets(getAdUnlockedCount('budget'));
      toast.success("You've unlocked an additional budget category!");
    } else {
      toast.error("Couldn't unlock additional budget. Daily limit may be reached.");
    }
  };

  // Unlock additional expense through ad watching
  const unlockAdditionalExpense = () => {
    if (unlockThroughAd('expense')) {
      setAdUnlockedExpenses(getAdUnlockedCount('expense'));
      toast.success("You've unlocked an additional expense entry!");
    } else {
      toast.error("Couldn't unlock additional expense. Daily limit may be reached.");
    }
  };

  // Method to update total balance
  const updateTotalBalance = (newBalance: number) => {
    setTotalBalance(newBalance);
    localStorage.setItem('spendwise-total-balance', newBalance.toString());
    toast.success(`Total balance updated to ${getCurrencySymbol()}${newBalance.toFixed(2)}`);
  };

  return {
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
    isLoading: expensesLoading || budgetsLoading,
    getCurrencySymbol,
    handleAddExpense,
    handleSetBudget,
    toggleExpenseForm,
    toggleBudgetForm,
    budgetLimitReached,
    expenseLimitReached,
    setActiveTab,
    showPremiumUpgrade,
    closeUpgradeModal,
    unlockAdditionalBudget,
    unlockAdditionalExpense,
    updateTotalBalance,
    adUnlockedBudgets,
    adUnlockedExpenses,
  };
};
