
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import BaseHeader from '@/components/ui/BaseHeader';
import UserProfileSettings from '@/components/personalization/UserProfileSettings';
import { Button } from '@/components/ui/button';
import { AuthService } from '@/services/AuthService';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { toast } from 'sonner';

const ProfileSettings: React.FC = () => {
  const [showContinueButton, setShowContinueButton] = useState(false);
  const navigate = useNavigate();

  const checkProfileCompletion = () => {
    const profileComplete = localStorage.getItem('spendwise-profile-complete') === 'true';
    const username = localStorage.getItem('spendwise-username');
    const validUsername = username && username !== 'User' && username.trim() !== '';
    
    return profileComplete || validUsername;
  };

  useEffect(() => {
    // Initial check
    setShowContinueButton(checkProfileCompletion());
    
    // Listen for changes to localStorage
    const handleStorageChange = () => {
      setShowContinueButton(checkProfileCompletion());
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const handleContinueToDashboard = () => {
    // Mark onboarding as complete
    localStorage.setItem('spendwise-profile-complete', 'true');
    navigate('/dashboard');
  };

  const clearAllData = () => {
    // Get all keys in localStorage
    const keys = Object.keys(localStorage);
    
    // Filter and remove all keys that start with "spendwise-"
    keys.forEach(key => {
      if (key.startsWith('spendwise-')) {
        localStorage.removeItem(key);
      }
    });
    
    toast.success("All app data has been cleared");
    
    // Reset the app by redirecting to login
    setTimeout(() => {
      navigate('/login');
    }, 1000);
  };
  
  return (
    <div className="min-h-screen bg-spendwise-offWhite">
      <BaseHeader 
        title="Profile Settings" 
        backTo="/security-setup"
        gradient={false}
      />

      <div className="container max-w-4xl mx-auto py-6 px-4">
        <div className="bg-card rounded-lg border shadow-sm p-6">
          <div className="mb-6 p-4 rounded-lg bg-primary/5 border border-primary/20">
            <h2 className="font-semibold text-primary">Complete Your Profile</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Please set up your profile information to continue to the dashboard
            </p>
          </div>
          
          <UserProfileSettings />
          
          {showContinueButton && (
            <div className="mt-6 pt-6 border-t">
              <Button 
                onClick={handleContinueToDashboard}
                className="w-full"
              >
                Complete Setup & Go to Dashboard
              </Button>
            </div>
          )}
          
          <div className="mt-8 pt-6 border-t">
            <Accordion type="single" collapsible>
              <AccordionItem value="danger-zone">
                <AccordionTrigger className="text-red-500 font-semibold">
                  Danger Zone
                </AccordionTrigger>
                <AccordionContent>
                  <div className="p-4 rounded-lg bg-red-50 border border-red-200">
                    <h3 className="font-medium mb-2">Clear All Data</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      This action will remove all your personal data, settings, and transactions. 
                      This is equivalent to reinstalling the app and cannot be undone.
                    </p>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" className="w-full flex items-center">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Reset App
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action will permanently delete all your data, including profile information, 
                            transactions, budgets, savings goals, and preferences. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={clearAllData}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Reset
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
