
import React from 'react';
import { motion } from 'framer-motion';
import { Home, ReceiptText, Plus, Calendar, LineChart } from 'lucide-react';
import { Link } from 'react-router-dom';

interface DashboardFooterProps {
  toggleExpenseForm: () => void;
}

// Mobile-only tab bar: hidden from `lg` up, where SideNav takes over.
const DashboardFooter: React.FC<DashboardFooterProps> = ({ toggleExpenseForm }) => {
  return (
    <motion.div
      className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-spendwise-lightGray/50 py-2 px-6 lg:hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.4 }}
    >
      <div className="flex justify-between items-center">
        <Link to="/dashboard" className="flex flex-col items-center p-2 text-spendwise-blue">
          <Home className="w-6 h-6" />
          <span className="text-xs mt-1">Home</span>
        </Link>
        
        <Link to="/transaction-history" className="flex flex-col items-center p-2 text-spendwise-gray">
          <ReceiptText className="w-6 h-6" />
          <span className="text-xs mt-1">Transactions</span>
        </Link>
        
        <button 
          className="flex flex-col items-center p-2"
          onClick={toggleExpenseForm}
        >
          <div className="bg-spendwise-blue w-12 h-12 rounded-full flex items-center justify-center -mt-6 shadow-lg">
            <Plus className="w-6 h-6 text-white" />
          </div>
        </button>
        
        <Link to="/recurring-expenses" className="flex flex-col items-center p-2 text-spendwise-gray">
          <Calendar className="w-6 h-6" />
          <span className="text-xs mt-1">Recurring</span>
        </Link>
        
        <Link to="/reports" className="flex flex-col items-center p-2 text-spendwise-gray">
          <LineChart className="w-6 h-6" />
          <span className="text-xs mt-1">Reports</span>
        </Link>
      </div>
    </motion.div>
  );
};

export default DashboardFooter;
