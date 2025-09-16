
import React from 'react';
import { motion } from 'framer-motion';

interface TabSwitcherProps {
  activeTab: 'spending' | 'budgets';
  setActiveTab: (tab: 'spending' | 'budgets') => void;
}

const TabSwitcher: React.FC<TabSwitcherProps> = ({
  activeTab,
  setActiveTab
}) => {
  return (
    <motion.div 
      className="px-6 mt-6 mb-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.38, duration: 0.4 }}
    >
      <div className="flex border-b border-spendwise-lightGray/50">
        <button 
          className={`py-2 px-4 font-medium text-sm ${activeTab === 'spending' ? 'text-spendwise-blue border-b-2 border-spendwise-blue' : 'text-spendwise-gray'}`}
          onClick={() => setActiveTab('spending')}
        >
          Spending
        </button>
        <button 
          className={`py-2 px-4 font-medium text-sm ${activeTab === 'budgets' ? 'text-spendwise-blue border-b-2 border-spendwise-blue' : 'text-spendwise-gray'}`}
          onClick={() => setActiveTab('budgets')}
        >
          Budgets
        </button>
      </div>
    </motion.div>
  );
};

export default TabSwitcher;
