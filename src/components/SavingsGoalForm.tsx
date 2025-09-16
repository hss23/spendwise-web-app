
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Target, CalendarDays, BadgeDollarSign, PlusCircle } from 'lucide-react';
import { SavingsGoal, addSavingsGoal, updateSavingsGoal } from '../services/SavingsGoalService';
import { toast } from 'sonner';

interface SavingsGoalFormProps {
  onClose: () => void;
  onGoalSet: (goals: SavingsGoal[]) => void;
  currencySymbol: string;
  existingGoal?: SavingsGoal;
}

const SavingsGoalForm: React.FC<SavingsGoalFormProps> = ({ 
  onClose, 
  onGoalSet, 
  currencySymbol,
  existingGoal 
}) => {
  const [name, setName] = useState(existingGoal?.name || '');
  const [targetAmount, setTargetAmount] = useState(existingGoal?.targetAmount?.toString() || '');
  const [currentAmount, setCurrentAmount] = useState(existingGoal?.currentAmount?.toString() || '0');
  const [targetDate, setTargetDate] = useState(existingGoal?.targetDate || '');
  const [category, setCategory] = useState(existingGoal?.category || 'other');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Please enter a goal name');
      return;
    }
    
    if (!targetAmount || parseFloat(targetAmount) <= 0) {
      toast.error('Please enter a valid target amount');
      return;
    }
    
    const goal = {
      name,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount) || 0,
      targetDate: targetDate || undefined,
      category: category || 'other',
    };
    
    let updatedGoals;
    if (existingGoal) {
      updatedGoals = updateSavingsGoal({
        ...goal,
        id: existingGoal.id,
        createdAt: existingGoal.createdAt
      });
      toast.success('Savings goal updated!');
    } else {
      updatedGoals = addSavingsGoal(goal);
      toast.success('New savings goal added!');
    }
    
    onGoalSet(updatedGoals);
    onClose();
  };
  
  const categories = [
    { id: 'vacation', name: 'Vacation' },
    { id: 'emergency', name: 'Emergency Fund' },
    { id: 'education', name: 'Education' },
    { id: 'home', name: 'Home/Housing' },
    { id: 'car', name: 'Car/Vehicle' },
    { id: 'retirement', name: 'Retirement' },
    { id: 'wedding', name: 'Wedding' },
    { id: 'gadget', name: 'Electronics/Gadgets' },
    { id: 'other', name: 'Other' }
  ];
  
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          <div className="p-5 border-b border-spendwise-lightGray/50 flex justify-between items-center">
            <div className="flex items-center">
              <Target className="w-5 h-5 text-spendwise-success mr-2" />
              <h2 className="text-lg font-semibold text-spendwise-darkGray">
                {existingGoal ? 'Edit Savings Goal' : 'New Savings Goal'}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="text-spendwise-gray hover:text-spendwise-darkGray transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-5">
            <div className="mb-4">
              <label className="block text-sm font-medium text-spendwise-darkGray mb-1">
                Goal Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Summer Vacation, New Laptop"
                  className="w-full px-4 py-2 border border-spendwise-lightGray rounded-lg focus:ring-2 focus:ring-spendwise-success/50 focus:border-spendwise-success outline-none transition-colors"
                  required
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-spendwise-darkGray mb-1">
                  Target Amount
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-spendwise-gray">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="1000"
                    className="w-full pl-8 pr-4 py-2 border border-spendwise-lightGray rounded-lg focus:ring-2 focus:ring-spendwise-success/50 focus:border-spendwise-success outline-none transition-colors"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-spendwise-darkGray mb-1">
                  Current Savings
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-spendwise-gray">
                    {currencySymbol}
                  </span>
                  <input
                    type="number"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    placeholder="0"
                    className="w-full pl-8 pr-4 py-2 border border-spendwise-lightGray rounded-lg focus:ring-2 focus:ring-spendwise-success/50 focus:border-spendwise-success outline-none transition-colors"
                    min="0"
                    step="0.01"
                  />
                </div>
              </div>
            </div>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-spendwise-darkGray mb-1">
                Target Date (Optional)
              </label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-spendwise-gray">
                  <CalendarDays className="w-4 h-4" />
                </div>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-spendwise-lightGray rounded-lg focus:ring-2 focus:ring-spendwise-success/50 focus:border-spendwise-success outline-none transition-colors"
                />
              </div>
            </div>
            
            <div className="mb-5">
              <label className="block text-sm font-medium text-spendwise-darkGray mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2 border border-spendwise-lightGray rounded-lg focus:ring-2 focus:ring-spendwise-success/50 focus:border-spendwise-success outline-none transition-colors"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-spendwise-lightGray rounded-lg text-spendwise-darkGray hover:bg-spendwise-lightGray/50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-spendwise-success text-white rounded-lg hover:bg-spendwise-success/90 transition-colors flex items-center"
              >
                {existingGoal ? (
                  'Update Goal'
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4 mr-1" /> Add Goal
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SavingsGoalForm;
