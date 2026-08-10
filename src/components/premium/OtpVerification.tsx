
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface OtpVerificationProps {
  onVerified: () => void;
  onCancel: () => void;
}

const OtpVerification: React.FC<OtpVerificationProps> = ({ onVerified, onCancel }) => {
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');

  // This is a payment-confirmation OTP, not an account sign-in. It previously
  // borrowed the (simulated) phone-auth verify from AuthContext; account auth is
  // now email + password, so this stands alone. Purchases are currently disabled
  // (see PURCHASES_ENABLED in services/SubscriptionService.ts), so nothing
  // reaches this component - wire it to a real payment provider before re-enabling.
  const verify = async (value: string): Promise<boolean> => value !== '0000';

  const inputRefs = [
    React.useRef<HTMLInputElement>(null),
    React.useRef<HTMLInputElement>(null),
    React.useRef<HTMLInputElement>(null),
    React.useRef<HTMLInputElement>(null),
  ];

  useEffect(() => {
    // Auto-focus the first input
    if (inputRefs[0].current) {
      inputRefs[0].current.focus();
    }
  }, []);

  const handleInputChange = (index: number, value: string) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;
    
    const newOtp = [...otp];
    // Take only the last character if multiple are pasted
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    setError('');
    
    // Auto-focus next input if value is entered
    if (value && index < 3 && inputRefs[index + 1].current) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Move to previous input on backspace if current input is empty
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  const handleVerify = async () => {
    const otpValue = otp.join('');
    
    // Validation
    if (otpValue.length !== 4) {
      setError('Please enter a valid 4-digit OTP');
      return;
    }
    
    setIsVerifying(true);
    
    try {
      const verified = await verify(otpValue);
      if (verified) {
        onVerified();
      } else {
        setError('Invalid OTP. Please try again.');
      }
    } catch (error) {
      setError('Verification failed. Please try again.');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendOtp = () => {
    // Reset OTP fields
    setOtp(['', '', '', '']);
    setError('');
    
    // Auto-focus the first input
    if (inputRefs[0].current) {
      inputRefs[0].current.focus();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-md mx-auto text-center p-4"
    >
      <div className="mb-8">
        <div className="rounded-full bg-primary/20 p-4 mx-auto w-16 h-16 flex items-center justify-center mb-4">
          <Shield className="h-6 w-6 text-primary" />
        </div>
        <h2 className="text-xl font-semibold mb-2">Verification Required</h2>
        <p className="text-muted-foreground">
          We've sent a one-time password to your registered mobile number.
          Please enter it below to continue.
        </p>
      </div>
      
      <div className="space-y-6 mb-8">
        <div className="flex justify-center gap-2">
          {otp.map((digit, index) => (
            <Input
              key={index}
              ref={inputRefs[index]}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleInputChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="w-12 h-12 text-center text-xl"
              autoComplete="one-time-code"
            />
          ))}
        </div>
        
        {error && (
          <div className="text-destructive text-sm">
            {error}
          </div>
        )}
        
        <div className="flex justify-center">
          <Button 
            variant="link" 
            onClick={handleResendOtp}
            className="text-sm h-auto p-0"
          >
            Resend OTP
          </Button>
        </div>
      </div>
      
      <div className="flex flex-col space-y-2">
        <Button 
          onClick={handleVerify} 
          disabled={isVerifying || otp.some(digit => !digit)}
          className="w-full"
        >
          {isVerifying ? 'Verifying...' : 'Verify & Proceed'}
        </Button>
        <Button 
          variant="outline" 
          onClick={onCancel}
          className="w-full"
        >
          Cancel
        </Button>
      </div>
      
      <p className="text-xs text-muted-foreground mt-6 flex items-center justify-center">
        <Shield className="h-3 w-3 mr-1" />
        Secure verification powered by SpendWise
      </p>
    </motion.div>
  );
};

export default OtpVerification;
