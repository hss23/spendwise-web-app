import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Fingerprint, Eye, EyeOff, Lock, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import OnboardingLayout from '../components/OnboardingLayout';

const SecuritySetup = () => {
  const navigate = useNavigate();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [option, setOption] = useState<'pin' | 'biometric' | 'skip'>('pin');
  const [error, setError] = useState('');

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= 4) {
      setPin(value);
      setError('');
    }
  };

  const handleConfirmPinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value) && value.length <= 4) {
      setConfirmPin(value);
      setError('');
    }
  };

  const handleContinue = () => {
    if (option === 'pin') {
      if (pin.length !== 4) {
        setError('PIN must be 4 digits');
        return;
      }
      
      if (pin !== confirmPin) {
        setError('PINs do not match');
        return;
      }
    }
    
    localStorage.setItem('spendwise-security', option);
    if (option === 'pin') {
      localStorage.setItem('spendwise-pin', pin);
    }
    
    navigate('/settings/profile');
  };

  return (
    <OnboardingLayout currentStep={2} totalSteps={3} backTo="/currency-selection">
      <div className="flex-1 flex flex-col">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-2xl font-bold text-spendwise-darkGray mb-2">Secure Your Account</h1>
          <p className="text-spendwise-gray mb-8">Choose how you want to protect your financial data</p>

          <div className="space-y-4 mb-8 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-4">
            <motion.div
              className={`p-4 border rounded-xl flex items-center cursor-pointer lg:flex-col lg:items-start lg:text-left ${option === 'pin' ? 'border-spendwise-blue bg-spendwise-blue/5' : 'border-spendwise-lightGray'}`}
              whileTap={{ scale: 0.98 }}
              onClick={() => setOption('pin')}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 lg:mr-0 lg:mb-3 ${option === 'pin' ? 'bg-spendwise-blue text-white' : 'bg-spendwise-lightGray text-spendwise-darkGray'}`}>
                <Lock className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-spendwise-darkGray">PIN Protection</h3>
                <p className="text-sm text-spendwise-gray">Secure your app with a 4-digit PIN</p>
              </div>
            </motion.div>

            <motion.div
              className={`p-4 border rounded-xl flex items-center cursor-pointer lg:flex-col lg:items-start lg:text-left ${option === 'biometric' ? 'border-spendwise-blue bg-spendwise-blue/5' : 'border-spendwise-lightGray'}`}
              whileTap={{ scale: 0.98 }}
              onClick={() => setOption('biometric')}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 lg:mr-0 lg:mb-3 ${option === 'biometric' ? 'bg-spendwise-blue text-white' : 'bg-spendwise-lightGray text-spendwise-darkGray'}`}>
                <Fingerprint className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-spendwise-darkGray">Biometric Security</h3>
                <p className="text-sm text-spendwise-gray">Use fingerprint or face recognition</p>
              </div>
            </motion.div>

            <motion.div
              className={`p-4 border rounded-xl flex items-center cursor-pointer lg:flex-col lg:items-start lg:text-left ${option === 'skip' ? 'border-spendwise-blue bg-spendwise-blue/5' : 'border-spendwise-lightGray'}`}
              whileTap={{ scale: 0.98 }}
              onClick={() => setOption('skip')}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 lg:mr-0 lg:mb-3 ${option === 'skip' ? 'bg-spendwise-blue text-white' : 'bg-spendwise-lightGray text-spendwise-darkGray'}`}>
                <XCircle className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-medium text-spendwise-darkGray">Skip for Now</h3>
                <p className="text-sm text-spendwise-gray">You can set up security later</p>
              </div>
            </motion.div>
          </div>

          {option === 'pin' && (
            <motion.div
              className="space-y-4 mb-8"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
            >
              <div className="relative">
                <label htmlFor="pin" className="block text-sm font-medium text-spendwise-darkGray mb-1">
                  Create a 4-digit PIN
                </label>
                <div className="relative">
                  <input
                    id="pin"
                    type={showPin ? 'text' : 'password'}
                    value={pin}
                    onChange={handlePinChange}
                    className="input-field pr-10"
                    placeholder="Enter PIN"
                    maxLength={4}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-spendwise-gray"
                    onClick={() => setShowPin(!showPin)}
                  >
                    {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="relative">
                <label htmlFor="confirmPin" className="block text-sm font-medium text-spendwise-darkGray mb-1">
                  Confirm PIN
                </label>
                <div className="relative">
                  <input
                    id="confirmPin"
                    type={showConfirmPin ? 'text' : 'password'}
                    value={confirmPin}
                    onChange={handleConfirmPinChange}
                    className="input-field pr-10"
                    placeholder="Confirm PIN"
                    maxLength={4}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-spendwise-gray"
                    onClick={() => setShowConfirmPin(!showConfirmPin)}
                  >
                    {showConfirmPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {error && (
                <motion.div
                  className="text-spendwise-danger text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {error}
                </motion.div>
              )}
            </motion.div>
          )}

          {option === 'biometric' && (
            <motion.div
              className="mb-8 p-4 bg-spendwise-lightGray/50 rounded-xl"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <p className="text-sm text-spendwise-gray">
                You'll be prompted to set up biometric authentication when you next open the app. This feature uses your device's built-in security.
              </p>
            </motion.div>
          )}
          
          <motion.button
            className="btn-primary w-full flex items-center justify-center"
            onClick={handleContinue}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Continue
            <ArrowRight className="ml-2 w-5 h-5" />
          </motion.button>
        </motion.div>
      </div>
    </OnboardingLayout>
  );
};

export default SecuritySetup;
