
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import BudgetList from '../components/BudgetList';
import { getBudgets, Budget } from '../services/BudgetService';
import { checkAllBudgets } from '../services/ExpenseService';
import BaseHeader from '@/components/ui/BaseHeader';

const ViewAllBudgets = () => {
  const location = useLocation();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [currency, setCurrency] = useState<string>('USD');
  const fromAlerts = location.state?.fromAlerts || false;
  
  useEffect(() => {
    const savedCurrency = localStorage.getItem('spendwise-currency') || 'USD';
    setCurrency(savedCurrency);
    
    const savedBudgets = getBudgets();
    setBudgets(savedBudgets);
    
    const budgetAlerts = checkAllBudgets();
    const filteredAlerts = budgetAlerts.filter(alert => alert.percentage >= 80);
    setAlerts(filteredAlerts);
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
  
  const handleBudgetDeleted = (updatedBudgets: Budget[]) => {
    setBudgets(updatedBudgets);
    
    // Update alerts after a budget is deleted
    const budgetAlerts = checkAllBudgets();
    const filteredAlerts = budgetAlerts.filter(alert => alert.percentage >= 80);
    setAlerts(filteredAlerts);
  };
  
  return (
    <div className="min-h-screen bg-spendwise-offWhite pb-20">
      <BaseHeader 
        title="All Budgets" 
        backTo="/dashboard"
      />
      
      <div className="p-6">
        {fromAlerts && alerts.length > 0 && (
          <motion.div 
            className="mb-6 bg-spendwise-warning/10 border border-spendwise-warning/30 rounded-xl p-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-start">
              <div className="bg-spendwise-warning/20 rounded-full p-2 mr-3 mt-0.5">
                <AlertTriangle className="w-5 h-5 text-spendwise-warning" />
              </div>
              <div>
                <h3 className="font-medium text-spendwise-darkGray">Budget Alerts</h3>
                <p className="text-sm text-spendwise-gray">
                  You have {alerts.length} budget categories that need attention.
                </p>
                <p className="text-sm text-spendwise-gray mt-1">
                  Consider adjusting your spending or increasing your budgets.
                </p>
              </div>
            </div>
          </motion.div>
        )}
        
        <h2 className="text-lg font-semibold text-spendwise-darkGray mb-4">All Category Budgets</h2>
        
        {budgets.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50">
            <p className="text-spendwise-gray">No budgets set yet</p>
            <Link 
              to="/dashboard"
              className="text-spendwise-blue text-sm font-medium block mt-2"
            >
              Go back to dashboard to set budgets
            </Link>
          </div>
        ) : (
          <BudgetList 
            budgets={budgets} 
            currencySymbol={getCurrencySymbol()} 
            onBudgetDeleted={handleBudgetDeleted}
          />
        )}
      </div>
    </div>
  );
};

export default ViewAllBudgets;
