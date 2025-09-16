
import React from 'react';
import { motion } from 'framer-motion';
import { Target, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SavingsGoal as SavingsGoalType, calculateGoalProgress, suggestAdjustment } from '../services/SavingsGoalService';

interface SavingsGoalProps {
  goal?: SavingsGoalType;
  currencySymbol: string;
}

const SavingsGoal: React.FC<SavingsGoalProps> = ({ goal, currencySymbol }) => {
  if (!goal) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <div className="bg-spendwise-success/20 rounded-full p-2 mr-3">
              <Target className="w-5 h-5 text-spendwise-success" />
            </div>
            <h3 className="font-medium text-spendwise-darkGray">Savings Goal</h3>
          </div>
        </div>
        
        <div className="text-center py-4">
          <p className="text-spendwise-gray mb-3">No savings goals set yet</p>
          <Link 
            to="/savings-goals"
            className="inline-block bg-spendwise-success text-white py-2 px-4 rounded-lg text-sm font-medium"
          >
            Set a savings goal
          </Link>
        </div>
      </div>
    );
  }
  
  const percentage = calculateGoalProgress(goal);
  const { message } = suggestAdjustment(goal);
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4 mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center">
          <div className="bg-spendwise-success/20 rounded-full p-2 mr-3">
            <Target className="w-5 h-5 text-spendwise-success" />
          </div>
          <div>
            <h3 className="font-medium text-spendwise-darkGray">{goal.name}</h3>
            <p className="text-xs text-spendwise-gray">{message}</p>
          </div>
        </div>
        <Link to="/savings-goals" className="text-spendwise-success p-1">
          <ChevronRight className="w-5 h-5" />
        </Link>
      </div>
      
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-spendwise-gray">Current</span>
        <span className="text-sm font-medium">{currencySymbol}{goal.currentAmount}</span>
      </div>
      
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm text-spendwise-gray">Target</span>
        <span className="text-sm font-medium">{currencySymbol}{goal.targetAmount}</span>
      </div>
      
      <div className="w-full h-2 bg-spendwise-lightGray rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-spendwise-success rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <div className="flex justify-end mt-1">
        <span className="text-xs px-2 py-0.5 bg-spendwise-success/10 text-spendwise-success rounded-full">
          {percentage}%
        </span>
      </div>
    </div>
  );
};

export default SavingsGoal;
