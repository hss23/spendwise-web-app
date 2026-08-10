
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, DollarSign } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Budget } from '../services/BudgetService';
import { useBudgets } from '@/hooks/api/useBudgets';
import { toast } from 'sonner';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BudgetFormProps {
  onClose: () => void;
  currencySymbol: string;
  onBudgetSet: (budget: Budget) => void;
}

const BudgetForm: React.FC<BudgetFormProps> = ({ onClose, currencySymbol, onBudgetSet }) => {
  const [category, setCategory] = useState('food');
  const [amount, setAmount] = useState('');
  const { budgets: existingBudgets } = useBudgets();

  useEffect(() => {
    // Pre-fill amount if a budget already exists for the selected category
    const existingBudget = existingBudgets.find(b => b.category === category);
    setAmount(existingBudget ? existingBudget.amount.toString() : '');
  }, [category, existingBudgets]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    // Reuse the existing budget's id so the save resolves to an update.
    const existing = existingBudgets.find(b => b.category === category);

    onBudgetSet({
      id: existing?.id ?? uuidv4(),
      category,
      amount: Number(amount),
    });

    toast.success('Budget saved successfully!');
    onClose();
  };

  // Category options for the select input
  const categories = [
    { id: 'food', name: 'Food & Dining' },
    { id: 'transport', name: 'Transportation' },
    { id: 'housing', name: 'Housing' },
    { id: 'utilities', name: 'Utilities' },
    { id: 'entertainment', name: 'Entertainment' },
    { id: 'shopping', name: 'Shopping' },
    { id: 'health', name: 'Healthcare' },
    { id: 'education', name: 'Education' },
    { id: 'travel', name: 'Travel' },
    { id: 'other', name: 'Other' },
  ];

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center bg-black/50 z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div 
        className="bg-white rounded-xl w-[90%] max-w-md overflow-hidden"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
      >
        <div className="p-4 bg-spendwise-blue text-white flex justify-between items-center">
          <h2 className="text-lg font-semibold">Set Budget</h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/20"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-spendwise-darkGray mb-1">
              Category
            </label>
            <Select
              value={category}
              onValueChange={(value) => setCategory(value)}
            >
              <SelectTrigger className="w-full border-spendwise-lightGray/50">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-spendwise-darkGray mb-1">
              Budget Amount
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-spendwise-gray">{currencySymbol}</span>
              </div>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full pl-8 pr-4 py-2 border border-spendwise-lightGray/50 rounded-md focus:outline-none focus:ring-2 focus:ring-spendwise-blue"
                step="0.01"
                min="0"
              />
            </div>
          </div>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-spendwise-lightGray text-spendwise-darkGray rounded-md hover:bg-spendwise-lightGray/20 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2 px-4 bg-spendwise-blue text-white rounded-md hover:bg-spendwise-blue/90 transition-colors flex items-center justify-center"
            >
              <Check className="w-4 h-4 mr-1" />
              Save
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default BudgetForm;
