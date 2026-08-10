
import React from 'react';
import { motion } from 'framer-motion';
import UserProfileButton from '../UserProfileButton';
import BalanceSettingDialog from '../BalanceSettingDialog';

interface DashboardHeaderProps {
  currencySymbol: string;
  totalBalance: number;
  onUpdateBalance: (newBalance: number) => void;
}

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ currencySymbol, totalBalance, onUpdateBalance }) => {
  const username = localStorage.getItem('spendwise-username') || 'there';

  return (
    <motion.header
      // Mobile keeps the tall status-bar-clearing hero (pt-12/pb-16, edge-to-edge,
      // rounded only at the bottom). Desktop trades that for a compact inset
      // banner - SideNav already carries branding, so this only needs to greet
      // the user and surface the balance.
      className="bg-spendwise-blue text-white pt-12 pb-16 px-6 rounded-b-3xl relative overflow-hidden lg:mx-6 lg:mt-6 lg:rounded-2xl lg:px-8 lg:pt-8 lg:pb-8"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
        <motion.div 
          className="absolute top-[-10%] right-[-10%] w-48 h-48 rounded-full bg-white/10"
          animate={{ 
            rotate: 360,
            x: [0, 10, 0],
            y: [0, -10, 0],
          }}
          transition={{ 
            rotate: { duration: 20, repeat: Infinity, ease: "linear" },
            x: { duration: 6, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 8, repeat: Infinity, ease: "easeInOut" },
          }}
        />
        <motion.div 
          className="absolute bottom-[-20%] left-[-10%] w-40 h-40 rounded-full bg-white/5"
          animate={{ 
            rotate: -360,
            x: [0, -10, 0],
            y: [0, 10, 0],
          }}
          transition={{ 
            rotate: { duration: 25, repeat: Infinity, ease: "linear" },
            x: { duration: 7, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 9, repeat: Infinity, ease: "easeInOut" },
          }}
        />
      </div>
      
      <div className="relative z-10">
        {/* Mobile: original title + profile button row. */}
        <div className="flex justify-between items-center mb-6 lg:hidden">
          <div className="flex flex-col items-start">
            <h1 className="text-2xl font-bold">SpendWise</h1>
            <p className="text-white/70 text-sm">Welcome to your dashboard</p>
          </div>
          <div className="flex items-center space-x-3">
            <UserProfileButton />
          </div>
        </div>

        {/* Desktop: personalized greeting instead - the account button already
            lives in SideNav, so it isn't repeated here. */}
        <div className="hidden lg:block mb-6">
          <p className="text-white/70 text-sm">{getGreeting()},</p>
          <h1 className="text-2xl font-bold">{username}</h1>
        </div>

        <BalanceSettingDialog
          currentBalance={totalBalance}
          currencySymbol={currencySymbol}
          onUpdateBalance={onUpdateBalance}
        >
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 cursor-pointer hover:bg-white/15 transition-colors lg:max-w-xs">
            <div className="text-sm text-white/70 mb-1">Total Balance</div>
            <div className="text-2xl font-bold mb-1">{currencySymbol}{totalBalance.toFixed(2)}</div>
            <div className="text-white/70 text-xs">Edit balance</div>
          </div>
        </BalanceSettingDialog>
      </div>
    </motion.header>
  );
};

export default DashboardHeader;
