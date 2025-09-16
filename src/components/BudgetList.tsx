
import React from 'react';
import { Trash2, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Budget, deleteBudget } from '../services/BudgetService';
import { getSpendingByCategory } from '../services/ExpenseService';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface BudgetListProps {
  budgets: Budget[];
  currencySymbol: string;
  onBudgetDeleted: (budgets: Budget[]) => void;
  limit?: number;
}

const BudgetList: React.FC<BudgetListProps> = ({ 
  budgets, 
  currencySymbol, 
  onBudgetDeleted, 
  limit 
}) => {
  const navigate = useNavigate();
  const spendingByCategory = getSpendingByCategory();
  
  // Map category IDs to names
  const categoryNames: Record<string, string> = {
    food: 'Food & Dining',
    transport: 'Transportation',
    housing: 'Housing',
    utilities: 'Utilities',
    entertainment: 'Entertainment',
    shopping: 'Shopping',
    health: 'Healthcare',
    education: 'Education',
    travel: 'Travel',
    other: 'Other',
  };
  
  const handleDelete = (id: string) => {
    const updatedBudgets = deleteBudget(id);
    onBudgetDeleted(updatedBudgets);
    toast.success('Budget removed');
  };
  
  // Sort budgets by percentage used (highest first)
  const sortedBudgets = [...budgets].sort((a, b) => {
    const spentA = spendingByCategory[a.category] || 0;
    const spentB = spendingByCategory[b.category] || 0;
    const percentA = (spentA / a.amount) * 100;
    const percentB = (spentB / b.amount) * 100;
    return percentB - percentA;
  });
  
  // Limit displayed budgets if limit is provided
  const displayedBudgets = limit ? sortedBudgets.slice(0, limit) : sortedBudgets;
  const hasMoreBudgets = limit !== undefined && sortedBudgets.length > limit;
  
  const handleViewAll = () => {
    navigate('/view-all-budgets');
  };
  
  return (
    <div className="space-y-4">
      {sortedBudgets.length === 0 ? (
        <div className="text-center text-spendwise-gray py-6">
          <p>No budgets set yet</p>
          <p className="text-sm mt-1">Add a budget to start tracking your spending</p>
        </div>
      ) : (
        <>
          {displayedBudgets.map((budget) => {
            const spent = spendingByCategory[budget.category] || 0;
            const percentage = Math.round((spent / budget.amount) * 100);
            
            // Determine color based on percentage
            let progressColor = 'bg-spendwise-blue';
            let textColor = 'text-spendwise-blue';
            
            if (percentage >= 100) {
              progressColor = 'bg-spendwise-danger';
              textColor = 'text-spendwise-danger';
            } else if (percentage >= 80) {
              progressColor = 'bg-spendwise-warning';
              textColor = 'text-spendwise-warning';
            }
            
            return (
              <motion.div 
                key={budget.id}
                className="bg-white rounded-lg shadow p-4 border border-spendwise-lightGray/30"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium text-spendwise-darkGray">
                    {categoryNames[budget.category] || budget.category}
                  </h3>
                  
                  <button 
                    onClick={() => handleDelete(budget.id)}
                    className="text-spendwise-gray hover:text-spendwise-danger p-1 rounded-full"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-spendwise-gray">
                    {currencySymbol}{spent.toFixed(2)} of {currencySymbol}{budget.amount.toFixed(2)}
                  </span>
                  <span className={`font-medium ${textColor}`}>
                    {percentage}%
                  </span>
                </div>
                
                <div className="w-full h-2 bg-spendwise-lightGray/30 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full ${progressColor} rounded-full`}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, percentage)}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              </motion.div>
            );
          })}
          
          {hasMoreBudgets && (
            <motion.button
              className="w-full py-3 flex items-center justify-center text-spendwise-blue font-medium border border-dashed border-spendwise-blue/30 rounded-lg hover:bg-spendwise-blue/5 transition-colors"
              onClick={handleViewAll}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <span>View All Budgets</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </motion.button>
          )}
        </>
      )}
    </div>
  );
};

export default BudgetList;
