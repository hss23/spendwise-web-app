
import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { BadgeDollarSignIcon, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthService } from "@/services/AuthService";
import { toast } from "sonner";

const Login: React.FC = () => {
  const navigate = useNavigate();

  const handleGetStarted = () => {
    // Clear any previously stored data to ensure fresh start
    // This helps when a user has reset the app and is starting again
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith('spendwise-') && 
          key !== 'spendwise-auth-state' && 
          key !== 'spendwise-subscription') {
        localStorage.removeItem(key);
      }
    });
    
    // Set up basic authentication state to avoid login issues
    const authState = {
      isAuthenticated: true,
      phoneNumber: "+1234567890", // Default phone number
      isVerified: true,
      otpId: "demo-otp-id"
    };
    
    // Save the auth state to localStorage
    AuthService.saveState(authState);
    
    toast.success("Setup initialized successfully");
    
    // Start onboarding with currency selection
    navigate("/currency-selection");
  };

  return (
    <div className="min-h-screen bg-spendwise-offWhite flex flex-col justify-center p-6">
      <div className="max-w-md w-full mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-lg border shadow-sm p-6"
        >
          <div className="text-center mb-8">
            <div className="rounded-full bg-primary/20 p-4 mx-auto w-16 h-16 flex items-center justify-center mb-4">
              <BadgeDollarSignIcon className="h-6 w-6 text-primary" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Welcome to SpendWise</h1>
            <p className="text-muted-foreground mb-6">
              Your personal finance companion
            </p>
            
            <Button 
              onClick={handleGetStarted} 
              className="w-full"
            >
              Get Started
            </Button>
            
            <p className="text-xs text-center text-muted-foreground mt-6">
              By continuing, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
