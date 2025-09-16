
import React, { useState, useEffect } from 'react';
import { Save, CalendarClock, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import DateFormatSettingsComponent from '@/components/personalization/DateFormatSettings';
import BaseHeader from '@/components/ui/BaseHeader';

const dateFormats = [
  { id: 'MM/dd/yyyy', label: 'MM/DD/YYYY (US)', example: '05/25/2023' },
  { id: 'dd/MM/yyyy', label: 'DD/MM/YYYY (UK/EU)', example: '25/05/2023' },
  { id: 'yyyy-MM-dd', label: 'YYYY-MM-DD (ISO)', example: '2023-05-25' },
  { id: 'MMMM d, yyyy', label: 'Month D, YYYY', example: 'May 25, 2023' },
  { id: 'd MMMM yyyy', label: 'D Month YYYY', example: '25 May 2023' },
];

const DateFormatSettings: React.FC = () => {
  const [dateFormat, setDateFormat] = useState<string>('MM/dd/yyyy');
  const [showInfoDialog, setShowInfoDialog] = useState(false);
  const [infoContent, setInfoContent] = useState({ title: '', description: '' });
  
  useEffect(() => {
    // Load date format preference
    const savedDateFormat = localStorage.getItem('spendwise-date-format');
    if (savedDateFormat) {
      setDateFormat(savedDateFormat);
    }
  }, []);
  
  const handleDateFormatChange = (format: string) => {
    setDateFormat(format);
  };
  
  const saveSettings = () => {
    // Save date format preference
    localStorage.setItem('spendwise-date-format', dateFormat);
    toast.success('Date format settings saved');
  };

  const showInfo = (title: string, description: string) => {
    setInfoContent({ title, description });
    setShowInfoDialog(true);
  };

  const rightContent = (
    <Button 
      variant="ghost" 
      size="sm" 
      onClick={() => showInfo("About Date Formats", "Choose how dates are displayed throughout the app. This affects all dates shown in transaction history, budgets, and reports.")}
      className="text-white hover:bg-white/10"
    >
      <Info className="h-4 w-4 mr-2" /> Help
    </Button>
  );

  return (
    <div className="min-h-screen bg-spendwise-offWhite">
      <BaseHeader 
        title="Date Format Settings" 
        backTo="/settings"
        rightContent={rightContent}
        gradient={false}
      />

      <div className="container max-w-4xl mx-auto py-6 px-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CalendarClock className="h-5 w-5 text-primary mr-2" />
              Date Display Format
            </CardTitle>
            <CardDescription>
              Select your preferred date format for the entire application
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <DateFormatSettingsComponent 
              dateFormat={dateFormat}
              dateFormats={dateFormats}
              handleDateFormatChange={handleDateFormatChange}
            />
            
            <Separator className="my-6" />
            
            <Button
              onClick={saveSettings}
              className="w-full"
            >
              <Save className="h-4 w-4 mr-2" />
              Save Date Format
            </Button>
          </CardContent>
        </Card>
      </div>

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

export default DateFormatSettings;
