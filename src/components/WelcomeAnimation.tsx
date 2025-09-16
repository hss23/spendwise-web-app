
import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { WalletCards, PiggyBank, BadgeDollarSign } from 'lucide-react';

const WelcomeAnimation: React.FC = () => {
  return (
    <div className="relative w-64 h-64 mx-auto mb-8">
      <motion.div
        className="absolute top-0 left-0 right-0 mx-auto w-full h-full flex items-center justify-center"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <div className="relative">
          <motion.div
            className="w-48 h-48 rounded-full bg-spendwise-blue/10 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            animate={{ 
              scale: [1, 1.05, 1],
            }}
            transition={{ 
              repeat: Infinity,
              duration: 4,
              ease: "easeInOut" 
            }}
          />
          <motion.div
            className="w-40 h-40 rounded-full bg-spendwise-blue/20 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            animate={{ 
              scale: [1, 1.1, 1],
            }}
            transition={{ 
              repeat: Infinity,
              duration: 3.5,
              delay: 0.2,
              ease: "easeInOut" 
            }}
          />
          <motion.div
            className="w-32 h-32 rounded-full bg-spendwise-blue/30 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            animate={{ 
              scale: [1, 1.15, 1],
            }}
            transition={{ 
              repeat: Infinity,
              duration: 3,
              delay: 0.4,
              ease: "easeInOut" 
            }}
          />
        </div>
      </motion.div>
      
      {/* Money icon */}
      <motion.div
        className="absolute top-6 right-0 rounded-full bg-white shadow-md p-3"
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}
      >
        <BadgeDollarSign className="w-8 h-8 text-spendwise-blue" />
      </motion.div>
      
      {/* Wallet icon */}
      <motion.div
        className="absolute top-1/2 left-2 transform -translate-y-1/2 rounded-full bg-white shadow-md p-3"
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      >
        <WalletCards className="w-8 h-8 text-spendwise-blue" />
      </motion.div>
      
      {/* Piggy bank icon */}
      <motion.div
        className="absolute bottom-4 right-12 rounded-full bg-white shadow-md p-3"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.5 }}
      >
        <PiggyBank className="w-8 h-8 text-spendwise-blue" />
      </motion.div>
      
      {/* Central logo */}
      <motion.div
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-full shadow-lg p-5"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.4, duration: 0.5, type: "spring" }}
      >
        <motion.div
          className="text-spendwise-blue"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <BadgeDollarSign className="w-12 h-12" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default WelcomeAnimation;
