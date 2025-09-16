
import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { getNotificationSettings } from './NotificationsPanel';

interface BudgetAlertProps {
  category: string;
  spent: number;
  budget: number;
  percentage: number;
  currencySymbol: string;
  categoryName: string;
}

const BudgetAlert: React.FC<BudgetAlertProps> = ({ 
  category, 
  spent, 
  budget, 
  percentage, 
  currencySymbol,
  categoryName
}) => {
  // Only show alert if budget usage is over 80%
  if (percentage < 80) return null;
  
  const isExceeded = percentage >= 100;
  
  useEffect(() => {
    // Check notification settings
    const settings = getNotificationSettings();
    
    // Show toast notifications based on user settings
    if (settings.spendingAlerts) {
      if (isExceeded && localStorage.getItem(`alert-shown-${category}`) !== 'exceeded') {
        // Show exceeded notification once
        toast.error(`Budget Alert: You've exceeded your ${categoryName} budget!`, {
          description: `${currencySymbol}${spent.toFixed(2)} of ${currencySymbol}${budget.toFixed(2)} budget`,
          duration: 7000,
        });
        localStorage.setItem(`alert-shown-${category}`, 'exceeded');
      } 
      else if (!isExceeded && percentage >= 80 && localStorage.getItem(`alert-shown-${category}`) !== 'warning') {
        // Show warning notification once
        toast.warning(`Budget Alert: You're close to your ${categoryName} budget limit`, {
          description: `${currencySymbol}${spent.toFixed(2)} of ${currencySymbol}${budget.toFixed(2)} budget (${percentage}%)`,
          duration: 7000,
        });
        localStorage.setItem(`alert-shown-${category}`, 'warning');
      }
    }
  }, [category, isExceeded, percentage, spent, budget, currencySymbol, categoryName]);
  
  return (
    <motion.div 
      className={`${isExceeded ? 'bg-spendwise-danger/10 border-spendwise-danger/30' : 'bg-spendwise-warning/10 border-spendwise-warning/30'} border rounded-xl p-4 mb-4`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-start">
        <div className={`${isExceeded ? 'bg-spendwise-danger/20' : 'bg-spendwise-warning/20'} rounded-full p-2 mr-3 mt-0.5`}>
          <AlertTriangle className={`w-5 h-5 ${isExceeded ? 'text-spendwise-danger' : 'text-spendwise-warning'}`} />
        </div>
        <div>
          <h3 className="font-medium text-spendwise-darkGray">
            {isExceeded ? 'Budget Exceeded' : 'Budget Alert'}
          </h3>
          <p className="text-sm text-spendwise-gray">
            You've {isExceeded ? 'exceeded' : 'used'} {percentage}% of your {categoryName} budget.
          </p>
          <p className="text-sm text-spendwise-gray mt-1">
            <span className="font-medium">{currencySymbol}{spent.toFixed(2)}</span> spent of {currencySymbol}{budget.toFixed(2)} budget
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default BudgetAlert;
