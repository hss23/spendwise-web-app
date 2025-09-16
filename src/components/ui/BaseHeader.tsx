
import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

type BaseHeaderProps = {
  title: string;
  backTo?: string;
  showBackButton?: boolean;
  rightContent?: ReactNode;
  gradient?: boolean;
};

const BaseHeader: React.FC<BaseHeaderProps> = ({
  title,
  backTo = "/dashboard",
  showBackButton = true,
  rightContent,
  gradient = true,
}) => {
  return (
    <motion.header 
      className={`${
        gradient 
          ? "bg-gradient-to-r from-spendwise-blue to-spendwise-blue/90" 
          : "bg-spendwise-blue"
      } text-white py-5 px-6 relative overflow-hidden shadow-md`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 -mt-32 -mr-32 bg-white/5 rounded-full"></div>
        <div className="absolute top-0 right-24 w-32 h-32 -mt-10 -mr-10 bg-white/5 rounded-full"></div>
      </div>
      
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center">
          {showBackButton && (
            <Link to={backTo} className="mr-4 p-2 rounded-full hover:bg-white/10 transition-colors">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          )}
          <h1 className="text-xl font-bold truncate">{title}</h1>
        </div>
        
        {rightContent && (
          <div className="flex items-center">
            {rightContent}
          </div>
        )}
      </div>
    </motion.header>
  );
};

export default BaseHeader;
