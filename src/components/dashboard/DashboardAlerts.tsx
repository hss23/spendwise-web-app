
import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BudgetAlert from '../BudgetAlert';

interface DashboardAlertsProps {
  budgetAlerts: any[];
  currencySymbol: string;
  getCategoryName: (categoryId: string) => string;
}

const DashboardAlerts: React.FC<DashboardAlertsProps> = ({ 
  budgetAlerts, 
  currencySymbol, 
  getCategoryName 
}) => {
  const navigate = useNavigate();
  
  if (budgetAlerts.length === 0) {
    return null;
  }
  
  return (
    <motion.div 
      className="px-6 mb-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4 }}
    >
      {budgetAlerts.length <= 2 && budgetAlerts.map((alert) => (
        <BudgetAlert 
          key={alert.category}
          category={alert.category}
          spent={alert.spent}
          budget={alert.budget}
          percentage={alert.percentage}
          currencySymbol={currencySymbol}
          categoryName={getCategoryName(alert.category)}
        />
      ))}
      
      {budgetAlerts.length > 2 && (
        <motion.div 
          className="bg-spendwise-warning/10 border border-spendwise-warning/30 rounded-xl p-4 mb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-start">
            <div className="bg-spendwise-warning/20 rounded-full p-2 mr-3 mt-0.5">
              <AlertTriangle className="w-5 h-5 text-spendwise-warning" />
            </div>
            <div>
              <h3 className="font-medium text-spendwise-darkGray">Multiple Budget Alerts</h3>
              <p className="text-sm text-spendwise-gray">
                You have {budgetAlerts.length} budget categories that need attention.
              </p>
              <button
                onClick={() => navigate('/view-all-budgets', { state: { fromAlerts: true } })}
                className="text-sm text-spendwise-blue font-medium mt-2"
              >
                View all alerts
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default DashboardAlerts;
