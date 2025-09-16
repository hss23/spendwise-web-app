
import React, { useState, useEffect } from 'react';
import { Play, FastForward, Check, X, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { hasReachedAdUnlockLimit, freeUserLimits } from '@/services/SubscriptionService';

interface WatchAdUnlockModalProps {
  open: boolean;
  onClose: () => void;
  onUnlock: () => void;
  featureName: string;
}

const WatchAdUnlockModal: React.FC<WatchAdUnlockModalProps> = ({
  open,
  onClose,
  onUnlock,
  featureName
}) => {
  const [watchingAd, setWatchingAd] = useState(false);
  const [adProgress, setAdProgress] = useState(0);
  const [adCompleted, setAdCompleted] = useState(false);
  const [adLimitReached, setAdLimitReached] = useState(false);
  
  useEffect(() => {
    if (open) {
      // Check if user has reached the daily ad unlock limit
      setAdLimitReached(hasReachedAdUnlockLimit());
    }
  }, [open]);
  
  const startAd = () => {
    setWatchingAd(true);
    
    // Simulate ad progress (5 seconds total)
    const interval = setInterval(() => {
      setAdProgress(prev => {
        const newProgress = prev + 20;
        if (newProgress >= 100) {
          clearInterval(interval);
          setAdCompleted(true);
          return 100;
        }
        return newProgress;
      });
    }, 1000);
  };
  
  const skipAd = () => {
    setWatchingAd(false);
    setAdProgress(0);
    onClose();
  };
  
  const handleUnlock = () => {
    toast.success(`Unlocked one additional ${featureName}!`);
    onUnlock();
    onClose();
    
    // Reset state for next time
    setWatchingAd(false);
    setAdProgress(0);
    setAdCompleted(false);
  };
  
  if (adLimitReached) {
    return (
      <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Daily Ad Limit Reached</DialogTitle>
            <DialogDescription>
              You've watched the maximum number of ads today ({freeUserLimits.maxAdUnlocksPerDay})
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col items-center p-4">
            <div className="text-center">
              <div className="bg-amber-100 p-4 rounded-full mx-auto mb-4">
                <Info className="h-10 w-10 text-amber-600" />
              </div>
              <p className="mb-4">You've reached your daily limit for ad unlocks. Please try again tomorrow or upgrade to Premium for unlimited access.</p>
              <Button 
                variant="outline" 
                onClick={onClose} 
                className="w-full mb-2">
                Close
              </Button>
              <Button 
                onClick={() => {
                  onClose();
                  // Navigate to subscription page
                  window.location.href = '/subscription-plans';
                }}
                className="w-full">
                Upgrade to Premium
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }
  
  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Watch Ad to Unlock</DialogTitle>
          <DialogDescription>
            Watch a short advertisement to unlock one additional {featureName}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col items-center p-4">
          {!watchingAd && !adCompleted ? (
            <div className="text-center">
              <div className="bg-primary/10 p-4 rounded-full mx-auto mb-4">
                <Play className="h-10 w-10 text-primary" />
              </div>
              <p className="mb-4">Watch a 5-second ad to unlock one additional {featureName}</p>
              <Button onClick={startAd} className="w-full mb-2">
                Watch Ad
              </Button>
              <Button variant="outline" onClick={onClose} className="w-full">
                Cancel
              </Button>
            </div>
          ) : watchingAd && !adCompleted ? (
            <div className="w-full text-center">
              <motion.div 
                className="bg-muted/30 h-40 flex items-center justify-center mb-4 rounded-md overflow-hidden"
                animate={{ 
                  backgroundColor: ['#f3f4f6', '#e5e7eb', '#d1d5db', '#e5e7eb', '#f3f4f6'],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <p className="text-sm text-muted-foreground">Advertisement playing...</p>
              </motion.div>
              
              <div className="w-full bg-muted h-2 rounded-full mb-4">
                <motion.div 
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${adProgress}%` }}
                />
              </div>
              
              <p className="text-sm text-muted-foreground mb-4">
                Ad will complete in {Math.ceil((100 - adProgress) / 20)} seconds
              </p>
              
              <Button variant="outline" onClick={skipAd} size="sm" className="w-full">
                <FastForward className="h-4 w-4 mr-2" />
                Skip (No Unlock)
              </Button>
            </div>
          ) : (
            <div className="text-center">
              <div className="bg-green-100 p-4 rounded-full mx-auto mb-4">
                <Check className="h-10 w-10 text-green-600" />
              </div>
              <p className="mb-4">Ad completed! You can now unlock one additional {featureName}</p>
              <Button onClick={handleUnlock} className="w-full mb-2">
                Unlock Now
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WatchAdUnlockModal;
