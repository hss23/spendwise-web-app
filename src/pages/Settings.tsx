
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Tag, CalendarClock, Download, Info, BellRing, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { checkSubscriptionStatus } from '@/services/SubscriptionService';
import InviteFriendCard from '@/components/settings/InviteFriendCard';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const [showInfoDialog, setShowInfoDialog] = React.useState(false);
  const [infoContent, setInfoContent] = React.useState({ title: '', description: '' });
  const { isSubscribed, plan } = checkSubscriptionStatus();
  const [username, setUsername] = useState("User");

  useEffect(() => {
    // Get username from localStorage
    const storedUsername = localStorage.getItem("spendwise-username");
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);

  const showInfo = (title: string, description: string) => {
    setInfoContent({ title, description });
    setShowInfoDialog(true);
  };

  const settingsOptions = [
    {
      id: 'profile',
      title: 'Profile',
      description: 'Update your personal information',
      icon: <User className="h-5 w-5 text-primary" />,
      path: '/settings/profile',
    },
    {
      id: 'notifications',
      title: 'Notifications',
      description: 'Manage notification preferences',
      icon: <BellRing className="h-5 w-5 text-primary" />,
      path: '/settings/notifications',
    },
    {
      id: 'categories',
      title: 'Categories',
      description: 'Customize category names',
      icon: <Tag className="h-5 w-5 text-primary" />,
      path: '/settings/categories',
    },
    {
      id: 'date-format',
      title: 'Date Format',
      description: 'Choose your preferred date format',
      icon: <CalendarClock className="h-5 w-5 text-primary" />,
      path: '/settings/date-format',
    },
    {
      id: 'export',
      title: 'Export & Backup',
      description: 'Export data and create backups',
      icon: <Download className="h-5 w-5 text-primary" />,
      path: '/settings/export',
    },
  ];

  return (
    <div className="container max-w-4xl mx-auto py-6 px-4">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate('/dashboard')}
            className="mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-sm text-muted-foreground">Hello, {username}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => showInfo("About Settings", "Customize your SpendWise experience by modifying your profile, appearance preferences, and data management options.")}
        >
          <Info className="h-4 w-4 mr-2" /> Help
        </Button>
      </div>

      {/* Purchase plans disabled - both the upgrade prompt and the "manage plan"
          card linked to the removed /subscription-plans route.
      {!isSubscribed && (
        <div className="mb-6 p-4 rounded-lg border border-primary bg-primary/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full transform translate-x-8 -translate-y-8"></div>
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-start">
              <div className="bg-primary/20 p-2 rounded-full mr-3">
                <Crown className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-primary">Upgrade to Premium</h3>
                <p className="text-sm mt-1 mb-2 text-muted-foreground">Unlock all premium features and remove limits</p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => navigate('/subscription-plans')}
              className="shrink-0"
            >
              Upgrade
            </Button>
          </div>
        </div>
      )}

      {isSubscribed && (
        <div className="mb-6 p-4 rounded-lg border border-primary bg-primary/5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/10 rounded-full transform translate-x-8 -translate-y-8"></div>
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-start">
              <div className="bg-primary/20 p-2 rounded-full mr-3">
                <Crown className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-primary">Premium Plan Active</h3>
                <p className="text-sm mt-1 mb-2 text-muted-foreground">All premium features are unlocked</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => navigate('/subscription-plans')}
              className="shrink-0"
            >
              Manage
            </Button>
          </div>
        </div>
      )}
      */}

      <InviteFriendCard />

      <Card>
        <CardContent className="p-6">
          <div className="grid gap-4">
            {settingsOptions.map((option) => (
              <div 
                key={option.id}
                className="flex items-center justify-between p-4 rounded-lg border hover:bg-accent/50 cursor-pointer transition-colors"
                onClick={() => navigate(option.path)}
              >
                <div className="flex items-center">
                  <div className="bg-primary/10 p-2 rounded-full">
                    {option.icon}
                  </div>
                  <div className="ml-3">
                    <h3 className="font-medium">{option.title}</h3>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </div>
                </div>
                <div className="text-muted-foreground">→</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showInfoDialog} onOpenChange={setShowInfoDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{infoContent.title}</DialogTitle>
            <DialogDescription>{infoContent.description}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;
