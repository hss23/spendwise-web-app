import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ExpenseData } from '../components/ExpenseForm';
import { Budget } from '../services/BudgetService';
import { getExpenses, addExpense, updateSpendingData } from '../services/ExpenseService';
import { getBudgets } from '../services/BudgetService';
import { getRecurringExpenses, getUpcomingExpenses } from '../services/RecurringExpenseService';
import { getActiveSavingsGoal } from '../services/SavingsGoalService';
import { 
  hasPremiumAccess, 
  getFeatureLimit, 
  checkSubscriptionStatus,
  getTrialDaysRemaining,
  unlockThroughAd,
  getAdUnlockedCount
} from '../services/SubscriptionService';
import { checkAllBudgets } from '../services/ExpenseService';

export const useDashboardState = () => {
  const [currency, setCurrency] = useState('USD');
  const [totalBalance, setTotalBalance] = useState(2750.00);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [spendingData, setSpendingData] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<ExpenseData[]>([]);
  
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [budgetAlerts, setBudgetAlerts] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'spending' | 'budgets'>('spending');
  const [upcomingRecurringExpenses, setUpcomingRecurringExpenses] = useState<any[]>([]);
  const [activeGoal, setActiveGoal] = useState<any>(null);
  const isPremium = hasPremiumAccess();
  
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
    
    const savedExpenses = getExpenses();
    setExpenses(savedExpenses);
    
    const savedBudgets = getBudgets();
    setBudgets(savedBudgets);
    
    const generatedSpendingData = updateSpendingData();
    setSpendingData(generatedSpendingData.length > 0 ? generatedSpendingData : defaultSpendingData);
    
    updateBudgetAlerts();
    
    const upcoming = getUpcomingExpenses();
    setUpcomingRecurringExpenses(upcoming);
    
    const goal = getActiveSavingsGoal();
    setActiveGoal(goal);
    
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
    
    // Listen for budget changes
    window.addEventListener('budget-updated', updateBudgetAlerts);
    
    return () => {
      window.removeEventListener('budget-updated', updateBudgetAlerts);
    };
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
  
  const updateBudgetAlerts = () => {
    const alerts = checkAllBudgets();
    const filteredAlerts = alerts.filter(alert => alert.percentage >= 80);
    setBudgetAlerts(filteredAlerts);
    
    // Dispatch event to notify components of budget changes
    const event = new CustomEvent('budget-updated');
    window.dispatchEvent(event);
  };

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

  const defaultSpendingData = [
    { name: 'Housing', value: 800, color: '#3B82F6' },
    { name: 'Food', value: 350, color: '#10B981' },
    { name: 'Entertainment', value: 240, color: '#F59E0B' },
    { name: 'Transport', value: 180, color: '#EF4444' },
    { name: 'Others', value: 120, color: '#8B5CF6' },
  ];

  const totalSpending = spendingData.reduce((sum, item) => sum + item.value, 0);

  const handleAddExpense = (expenseData: ExpenseData) => {
    // Check expense limit before adding
    if (!isPremium && 
        expenses.length >= getFeatureLimit('maxExpenses') + adUnlockedExpenses) {
      showPremiumUpgrade('expenses', true);
      return;
    }
    
    const updatedExpenses = addExpense(expenseData);
    setExpenses(updatedExpenses);
    
    const newSpendingData = updateSpendingData();
    setSpendingData(newSpendingData.length > 0 ? newSpendingData : defaultSpendingData);
    
    updateBudgetAlerts();
  };
  
  const handleSetBudget = (updatedBudgets: Budget[]) => {
    setBudgets(updatedBudgets);
    updateBudgetAlerts();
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
