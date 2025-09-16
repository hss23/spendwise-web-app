
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { WifiOff, Check } from 'lucide-react';

const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showMessage, setShowMessage] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowMessage(true);
      setTimeout(() => setShowMessage(false), 5000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowMessage(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Check initial state and show message if offline on load
    if (!navigator.onLine) {
      setShowMessage(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <AnimatePresence>
      {showMessage && (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-center p-4 ${
            isOnline ? 'bg-green-500' : 'bg-amber-600'
          } text-white`}
        >
          <div className="flex items-center">
            {isOnline ? (
              <>
                <Check className="w-5 h-5 mr-2" />
                <span>You're back online! Your data has been saved locally.</span>
              </>
            ) : (
              <>
                <WifiOff className="w-5 h-5 mr-2" />
                <span>
                  You're offline. Don't worry, SpendWise works offline. Your data is saved locally.
                </span>
              </>
            )}
          </div>
          <button
            onClick={() => setShowMessage(false)}
            className="ml-4 text-white p-1"
          >
            ✕
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OfflineIndicator;
