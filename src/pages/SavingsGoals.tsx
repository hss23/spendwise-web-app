
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Target, PiggyBank, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import SavingsGoalCard from '../components/SavingsGoalCard';
import SavingsGoalForm from '../components/SavingsGoalForm';
import { 
  SavingsGoal, 
  getSavingsGoals, 
  deleteSavingsGoal, 
  updateSavingsGoalAmount 
} from '../services/SavingsGoalService';
import { hasPremiumAccess, getFeatureLimit } from '../services/SubscriptionService';
import FreePlanAd from '../components/FreePlanAd';
import { toast } from 'sonner';

const SavingsGoals = () => {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<SavingsGoal | undefined>(undefined);
  const [currency, setCurrency] = useState<string>('USD');
  const isPremium = hasPremiumAccess();
  const maxGoals = getFeatureLimit('maxSavingsGoals');
  
  useEffect(() => {
    const savedCurrency = localStorage.getItem('spendwise-currency') || 'USD';
    setCurrency(savedCurrency);
    
    const savedGoals = getSavingsGoals();
    setGoals(savedGoals);
    
    // Listen for subscription changes
    const handleSubscriptionChange = () => {
      // Force re-render
      setGoals([...getSavingsGoals()]);
    };
    
    window.addEventListener('subscription-updated', handleSubscriptionChange);
    
    return () => {
      window.removeEventListener('subscription-updated', handleSubscriptionChange);
    };
  }, []);
  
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
  
  const handleGoalSet = (updatedGoals: SavingsGoal[]) => {
    setGoals(updatedGoals);
  };
  
  const handleGoalDelete = (goalId: string) => {
    const updatedGoals = deleteSavingsGoal(goalId);
    setGoals(updatedGoals);
    toast.success('Savings goal deleted');
  };
  
  const handleGoalEdit = (goal: SavingsGoal) => {
    setSelectedGoal(goal);
    setShowGoalForm(true);
  };
  
  const handleUpdateAmount = (goalId: string, amount: number) => {
    const updatedGoal = updateSavingsGoalAmount(goalId, amount);
    if (updatedGoal) {
      const updatedGoals = goals.map(goal => 
        goal.id === goalId ? updatedGoal : goal
      );
      setGoals(updatedGoals);
      toast.success('Savings amount updated');
    }
  };
  
  const handleFormClose = () => {
    setShowGoalForm(false);
    setSelectedGoal(undefined);
  };
  
  const toggleGoalForm = () => {
    if (!isPremium && goals.length >= maxGoals && !showGoalForm) {
      toast.error(`Free plan allows only ${maxGoals} savings goal`);
      return;
    }
    
    setShowGoalForm(!showGoalForm);
    if (showGoalForm) {
      setSelectedGoal(undefined);
    }
  };
  
  return (
    <div className="min-h-screen bg-spendwise-offWhite pb-20">
      <motion.div 
        className="bg-white p-4 shadow-sm flex items-center sticky top-0 z-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Link to="/dashboard" className="mr-4">
          <ArrowLeft className="w-6 h-6 text-spendwise-darkGray" />
        </Link>
        <h1 className="text-xl font-semibold text-spendwise-darkGray">Savings Goals</h1>
      </motion.div>
      
      {!isPremium && goals.length >= maxGoals && (
        <div className="p-6">
          <FreePlanAd 
            featureName="savings goals"
            limitReached={true}
            variant="inline"
          />
        </div>
      )}
      
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-semibold text-spendwise-darkGray">Your Savings Goals</h2>
          <button 
            onClick={toggleGoalForm}
            className="bg-spendwise-success text-white p-2 rounded-full"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
        
        {goals.length === 0 ? (
          <motion.div 
            className="mt-4 bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-6 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <PiggyBank className="w-16 h-16 text-spendwise-success/50 mx-auto mb-3" />
            <h3 className="text-spendwise-darkGray font-medium mb-1">No Savings Goals Yet</h3>
            <p className="text-sm text-spendwise-gray mb-3">
              Start by setting a financial goal, like saving for a vacation or building an emergency fund.
            </p>
            <button
              onClick={toggleGoalForm}
              className="bg-spendwise-success text-white py-2 px-4 rounded-md text-sm font-medium"
            >
              Create Your First Goal
            </button>
          </motion.div>
        ) : (
          goals.map(goal => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              currencySymbol={getCurrencySymbol()}
              onEdit={handleGoalEdit}
              onDelete={handleGoalDelete}
              onUpdateAmount={handleUpdateAmount}
            />
          ))
        )}
        
        {!isPremium && goals.length === 0 && (
          <div className="mt-6">
            <FreePlanAd 
              featureName="savings tracking"
              variant="inline"
            />
          </div>
        )}
      </div>
      
      {showGoalForm && (
        <SavingsGoalForm
          onClose={handleFormClose}
          onGoalSet={handleGoalSet}
          currencySymbol={getCurrencySymbol()}
          existingGoal={selectedGoal}
        />
      )}
    </div>
  );
};

export default SavingsGoals;
