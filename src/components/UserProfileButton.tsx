
import React, { useState, useEffect } from 'react';
import { User, LogOut, Settings, Bell, ScanText, Download, Crown } from 'lucide-react';
import { toast } from 'sonner';
import NotificationsPanel from './NotificationsPanel';
import ReceiptScanner from './ReceiptScanner';
import { ExpenseData } from './ExpenseForm';
import { checkSubscriptionStatus } from '../services/SubscriptionService';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';

const UserProfileButton: React.FC = () => {
  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem('spendwise-username') || 'User';
  });
  const [avatar, setAvatar] = useState<string | null>(null);
  const [showReceiptScanner, setShowReceiptScanner] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState(checkSubscriptionStatus());
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const savedAvatar = localStorage.getItem('spendwise-avatar');
    if (savedAvatar) {
      setAvatar(savedAvatar);
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'spendwise-username') {
        setUserName(e.newValue || 'User');
      } else if (e.key === 'spendwise-avatar') {
        setAvatar(e.newValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    window.addEventListener('userProfileUpdated', () => {
      setUserName(localStorage.getItem('spendwise-username') || 'User');
      setAvatar(localStorage.getItem('spendwise-avatar'));
    });
    
    const handleSubscriptionChange = () => {
      setSubscriptionStatus(checkSubscriptionStatus());
    };
    
    window.addEventListener('subscription-updated', handleSubscriptionChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userProfileUpdated', () => {});
      window.removeEventListener('subscription-updated', handleSubscriptionChange);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
    toast.success('You have been logged out successfully');
  };

  const handleSettings = () => {
    navigate('/settings');
  };
  
  const handleNotificationSettings = () => {
    navigate('/settings/notifications');
  };
  
  const handleExportSettings = () => {
    navigate('/settings/export');
  };
  
  const handleScanReceipt = () => {
    if (!subscriptionStatus.isSubscribed) {
      navigate('/subscription-plans');
      return;
    }
    setShowReceiptScanner(true);
  };
  
  const handleUpgradeToPremium = () => {
    navigate('/subscription-plans');
  };
  
  const handleScanComplete = (data: any) => {
    const expenseData: ExpenseData = {
      id: Date.now().toString(),
      amount: parseFloat(data.amount) || 0,
      category: data.category || 'other',
      date: data.date || new Date(),
      paymentMethod: 'cash', // Default
      notes: `Receipt from ${data.merchant || 'unknown merchant'}`,
      receiptUrl: data.imageData,
    };
    
    const existingExpenses = JSON.parse(localStorage.getItem('spendwise-expenses') || '[]');
    
    const updatedExpenses = [...existingExpenses, expenseData];
    
    localStorage.setItem('spendwise-expenses', JSON.stringify(updatedExpenses));
    
    toast.success('Expense added from receipt');
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center overflow-hidden">
            {avatar ? (
              <img 
                src={avatar} 
                alt={userName} 
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-5 w-5 text-white" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>
            <div className="flex flex-col">
              <span className="font-medium">{userName}</span>
              <span className="text-xs text-muted-foreground">
                {subscriptionStatus.isSubscribed ? (
                  <span className="flex items-center text-primary">
                    <Crown className="h-3 w-3 mr-1" /> Premium Account
                  </span>
                ) : (
                  "Free Account"
                )}
              </span>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSettings}>
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={handleNotificationSettings}>
            <Bell className="h-4 w-4 mr-2" />
            Notification Settings
          </DropdownMenuItem>
          
          {subscriptionStatus.isSubscribed ? (
            <DropdownMenuItem onClick={handleScanReceipt}>
              <ScanText className="h-4 w-4 mr-2" />
              Scan Receipt
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={handleUpgradeToPremium}>
              <Crown className="h-4 w-4 mr-2 text-primary" />
              Upgrade to Premium
            </DropdownMenuItem>
          )}
          
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleExportSettings}>
            <Download className="h-4 w-4 mr-2" />
            Export & Backup
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      
      <ReceiptScanner 
        open={showReceiptScanner} 
        onOpenChange={setShowReceiptScanner}
        onScanComplete={handleScanComplete}
      />
    </>
  );
};

export default UserProfileButton;
