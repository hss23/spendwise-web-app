
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, CreditCard, Lock, Server } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface PaymentProcessingLoaderProps {
  onComplete: () => void;
}

const PaymentProcessingLoader: React.FC<PaymentProcessingLoaderProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  
  const steps = [
    { icon: <CreditCard className="h-5 w-5" />, label: 'Verifying payment details' },
    { icon: <Lock className="h-5 w-5" />, label: 'Securing transaction' },
    { icon: <Server className="h-5 w-5" />, label: 'Processing payment' },
    { icon: <Check className="h-5 w-5" />, label: 'Payment successful!' }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        // Calculate the new progress
        const newProgress = prev + (2 + Math.random() * 3);
        
        // Determine which step we're in based on progress
        if (newProgress >= 25 && currentStep < 1) setCurrentStep(1);
        if (newProgress >= 60 && currentStep < 2) setCurrentStep(2);
        if (newProgress >= 95) {
          clearInterval(interval);
          setCurrentStep(3);
          setProgress(100);
          // Wait a moment at 100% before completing
          setTimeout(onComplete, 1000);
          return 100;
        }
        
        return Math.min(newProgress, 99); // Cap at 99 until final step
      });
    }, 200);

    return () => clearInterval(interval);
  }, [currentStep, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-md mx-auto text-center p-6"
    >
      <div className="mb-8">
        <div className="rounded-full bg-primary/20 p-4 mx-auto w-16 h-16 flex items-center justify-center mb-4">
          <motion.div
            animate={{ rotate: progress < 100 ? 360 : 0 }}
            transition={{ 
              duration: 1.5, 
              repeat: progress < 100 ? Infinity : 0,
              ease: "linear" 
            }}
          >
            {steps[currentStep].icon}
          </motion.div>
        </div>
        <h2 className="text-xl font-semibold mb-2">Processing Your Payment</h2>
        <p className="text-muted-foreground">Please don't close this window while we process your payment.</p>
      </div>
      
      <div className="mb-8">
        <Progress value={progress} className="h-2 mb-4" />
        <p className="font-medium">{steps[currentStep].label}</p>
      </div>
      
      <div className="space-y-3">
        {steps.map((step, index) => (
          <div 
            key={index} 
            className={`flex items-center ${
              index <= currentStep 
                ? 'text-primary' 
                : 'text-muted-foreground'
            }`}
          >
            <div className={`w-6 h-6 rounded-full mr-3 flex items-center justify-center
              ${index < currentStep ? 'bg-primary/20' : 
                index === currentStep ? 'bg-primary/10 animate-pulse' : 
                'bg-muted'}`}
            >
              {index < currentStep ? 
                <Check className="h-3.5 w-3.5" /> : 
                <div className={`w-2 h-2 rounded-full ${
                  index === currentStep ? 'bg-primary' : 'bg-muted-foreground/30'
                }`} />
              }
            </div>
            <span className={index < currentStep ? 'line-through opacity-70' : ''}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
      
      <p className="text-xs text-muted-foreground mt-8 flex items-center justify-center">
        <Lock className="h-3 w-3 mr-1" />
        Secure transaction powered by SpendWise
      </p>
    </motion.div>
  );
};

export default PaymentProcessingLoader;
