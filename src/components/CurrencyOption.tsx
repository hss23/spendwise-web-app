
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CurrencyOptionProps {
  symbol: string;
  code: string;
  name: string;
  isSelected: boolean;
  onClick: () => void;
}

const CurrencyOption: React.FC<CurrencyOptionProps> = ({
  symbol,
  code,
  name,
  isSelected,
  onClick
}) => {
  return (
    <motion.button
      className={cn(
        "w-full p-4 rounded-xl transition-all duration-300 flex items-center",
        "border hover:border-spendwise-blue focus:outline-none focus:ring-2 focus:ring-spendwise-blue/30",
        isSelected 
          ? "border-spendwise-blue bg-spendwise-blue/5" 
          : "border-spendwise-lightGray/50 bg-white"
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
    >
      <div className="w-12 h-12 flex items-center justify-center bg-spendwise-lightGray rounded-full mr-4 text-xl font-semibold">
        {symbol}
      </div>
      
      <div className="flex-1 text-left">
        <div className="font-medium text-spendwise-darkGray">{code}</div>
        <div className="text-sm text-spendwise-gray truncate">{name}</div>
      </div>
      
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="ml-2"
        >
          <CheckCircle2 className="w-6 h-6 text-spendwise-blue" />
        </motion.div>
      )}
    </motion.button>
  );
};

export default CurrencyOption;
