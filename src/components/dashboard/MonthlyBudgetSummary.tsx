
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pencil, Check, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { getMonthlyBudget, setMonthlyBudget, resetMonthlyBudget } from '@/services/BudgetService';

interface MonthlyBudgetSummaryProps {
  totalSpending: number;
  currencySymbol: string;
}

const MonthlyBudgetSummary: React.FC<MonthlyBudgetSummaryProps> = ({ totalSpending, currencySymbol }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [budget, setBudget] = useState(1500); // Default budget
  const [inputValue, setInputValue] = useState('1500');

  // Load saved budget on first render
  useEffect(() => {
    const savedBudget = getMonthlyBudget();
    setBudget(savedBudget);
    setInputValue(savedBudget.toString());
  }, []);

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleSaveBudget = () => {
    // Validate budget input
    const budgetValue = parseFloat(inputValue);
    
    if (isNaN(budgetValue) || budgetValue < 0) {
      toast.error("Please enter a valid budget amount");
      return;
    }
    
    // Save to state and localStorage
    setBudget(budgetValue);
    setMonthlyBudget(budgetValue);
    setIsEditing(false);
    
    toast.success("Monthly budget updated successfully");
  };

  const handleResetBudget = () => {
    const zeroBudget = resetMonthlyBudget();
    setBudget(zeroBudget);
    setInputValue(zeroBudget.toString());
    setIsEditing(false);
    
    toast.success("Monthly budget reset to zero");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSaveBudget();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setInputValue(budget.toString()); // Reset to current value
    }
  };

  // Calculate budget usage percentage
  const budgetPercentage = budget > 0 ? Math.min(100, (totalSpending / budget) * 100) : 100;
  
  return (
    <motion.div 
      className="px-6 mb-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.4 }}
    >
      <div className="flex items-start mb-3">
        <h2 className="text-lg font-semibold text-spendwise-darkGray">Monthly Budget</h2>
      </div>
      
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-5">
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="text-sm text-spendwise-gray">Total Spent</div>
            <div className="text-xl font-semibold text-spendwise-darkGray">{currencySymbol}{totalSpending.toFixed(2)}</div>
          </div>
          <div>
            <div className="text-sm text-spendwise-gray text-right flex items-center justify-end">
              Budget
              {!isEditing && (
                <div className="flex ml-2">
                  <button 
                    onClick={handleEditClick}
                    className="text-spendwise-blue opacity-70 hover:opacity-100 transition-opacity"
                    title="Edit budget"
                  >
                    <Pencil size={14} />
                  </button>
                  <button 
                    onClick={handleResetBudget}
                    className="ml-2 text-spendwise-gray opacity-70 hover:opacity-100 transition-opacity"
                    title="Reset budget to zero"
                  >
                    <RotateCcw size={14} />
                  </button>
                </div>
              )}
            </div>
            {isEditing ? (
              <div className="flex items-center">
                <div className="text-spendwise-darkGray font-medium mr-1">{currencySymbol}</div>
                <Input
                  type="number"
                  value={inputValue}
                  onChange={handleInputChange}
                  onKeyDown={handleKeyDown}
                  className="w-24 h-8 text-base font-semibold"
                  autoFocus
                />
                <button 
                  onClick={handleSaveBudget} 
                  className="ml-2 bg-spendwise-blue text-white p-1 rounded-full hover:bg-spendwise-blue/90 transition-colors"
                >
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="text-xl font-semibold text-spendwise-darkGray text-right">
                {currencySymbol}{budget.toFixed(2)}
              </div>
            )}
          </div>
        </div>
        
        <div className="w-full h-4 bg-spendwise-lightGray rounded-full overflow-hidden mb-3">
          <motion.div 
            className={`h-full rounded-full ${budget === 0 ? 'bg-red-500' : budgetPercentage >= 100 ? 'bg-red-500' : budgetPercentage >= 80 ? 'bg-amber-500' : 'bg-spendwise-blue'}`}
            initial={{ width: 0 }}
            animate={{ width: `${budget === 0 ? 100 : budgetPercentage}%` }}
            transition={{ delay: 0.6, duration: 0.8 }}
          />
        </div>
        
        <div className="text-xs text-spendwise-gray text-right">
          {budget === 0 ? (
            <span className="text-red-500 font-medium">No budget set</span>
          ) : (
            <>
              {Math.round(budgetPercentage)}% of monthly budget used
              {budgetPercentage >= 100 && (
                <span className="text-red-500 ml-1 font-medium">• Budget exceeded</span>
              )}
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MonthlyBudgetSummary;
