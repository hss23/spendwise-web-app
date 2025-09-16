
import React from 'react';
import { motion } from 'framer-motion';
import { Target, AlertTriangle, Edit, Trash2 } from 'lucide-react';
import { SavingsGoal, calculateGoalProgress, suggestAdjustment } from '../services/SavingsGoalService';

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  currencySymbol: string;
  onEdit: (goal: SavingsGoal) => void;
  onDelete: (goalId: string) => void;
  onUpdateAmount?: (goalId: string, amount: number) => void;
}

const SavingsGoalCard: React.FC<SavingsGoalCardProps> = ({ 
  goal, 
  currencySymbol, 
  onEdit, 
  onDelete,
  onUpdateAmount
}) => {
  const percentage = calculateGoalProgress(goal);
  const { message, amountNeeded } = suggestAdjustment(goal);
  
  const getCategoryName = (categoryId: string): string => {
    const categories: Record<string, string> = {
      vacation: 'Vacation',
      emergency: 'Emergency Fund',
      education: 'Education',
      home: 'Home/Housing',
      car: 'Car/Vehicle',
      retirement: 'Retirement',
      wedding: 'Wedding',
      gadget: 'Electronics/Gadgets',
      other: 'Other'
    };
    
    return categories[categoryId] || 'Other';
  };
  
  const getTargetDateDisplay = () => {
    if (!goal.targetDate) return 'No target date';
    
    const targetDate = new Date(goal.targetDate);
    const now = new Date();
    
    // Calculate days remaining
    const diffTime = targetDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return `Target date passed (${targetDate.toLocaleDateString()})`;
    } else if (diffDays === 0) {
      return 'Due today';
    } else if (diffDays === 1) {
      return 'Due tomorrow';
    } else if (diffDays < 30) {
      return `${diffDays} days left`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months > 1 ? 's' : ''} left`;
    } else {
      return targetDate.toLocaleDateString();
    }
  };
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <div className="bg-spendwise-success/20 rounded-full p-2 mr-3">
            <Target className="w-5 h-5 text-spendwise-success" />
          </div>
          <div>
            <h3 className="font-medium text-spendwise-darkGray">{goal.name}</h3>
            <span className="text-xs text-spendwise-gray">{getCategoryName(goal.category || 'other')}</span>
          </div>
        </div>
        <span className="text-xs px-2 py-1 bg-spendwise-success/10 text-spendwise-success rounded-full">
          {percentage}%
        </span>
      </div>
      
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-spendwise-gray">Current</span>
        <span className="text-sm font-medium">{currencySymbol}{goal.currentAmount}</span>
      </div>
      
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-spendwise-gray">Target</span>
        <span className="text-sm font-medium">{currencySymbol}{goal.targetAmount}</span>
      </div>
      
      {goal.targetDate && (
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-spendwise-gray">Timeline</span>
          <span className="text-sm font-medium">{getTargetDateDisplay()}</span>
        </div>
      )}
      
      <div className="w-full h-2 bg-spendwise-lightGray rounded-full overflow-hidden mb-3">
        <motion.div 
          className="h-full bg-spendwise-success rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      
      {amountNeeded > 0 && (
        <div className="bg-spendwise-info/10 rounded-lg p-3 flex items-start mb-3">
          <AlertTriangle className="w-4 h-4 text-spendwise-info mt-0.5 mr-2 flex-shrink-0" />
          <p className="text-xs text-spendwise-darkGray">{message}</p>
        </div>
      )}
      
      {onUpdateAmount && (
        <div className="flex items-center gap-2 mb-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-spendwise-gray">
              {currencySymbol}
            </span>
            <input
              type="number"
              defaultValue={goal.currentAmount}
              placeholder="Update current amount"
              className="w-full pl-8 pr-4 py-2 border border-spendwise-lightGray rounded-lg focus:ring-2 focus:ring-spendwise-success/50 focus:border-spendwise-success outline-none transition-colors"
              min="0"
              step="0.01"
            />
          </div>
          <button
            onClick={() => {
              const input = document.querySelector('input[type="number"]') as HTMLInputElement;
              if (input && !isNaN(parseFloat(input.value))) {
                onUpdateAmount(goal.id, parseFloat(input.value));
              }
            }}
            className="px-3 py-2 bg-spendwise-success text-white rounded-lg hover:bg-spendwise-success/90 transition-colors"
          >
            Update
          </button>
        </div>
      )}
      
      <div className="flex justify-end gap-2">
        <button
          onClick={() => onEdit(goal)}
          className="p-2 text-spendwise-gray hover:text-spendwise-darkGray transition-colors"
        >
          <Edit className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(goal.id)}
          className="p-2 text-spendwise-gray hover:text-spendwise-danger transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default SavingsGoalCard;
