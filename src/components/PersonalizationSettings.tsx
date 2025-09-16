
import React, { useState, useEffect } from 'react';
import { Save, Paintbrush, CalendarClock, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Separator } from './ui/separator';
import AppearanceSettings from './personalization/AppearanceSettings';
import CategorySettings from './personalization/CategorySettings';
import DateFormatSettings from './personalization/DateFormatSettings';

interface Category {
  id: string;
  name: string;
  customName?: string;
}

const defaultCategories: Category[] = [
  { id: 'food', name: 'Food & Dining' },
  { id: 'transport', name: 'Transportation' },
  { id: 'housing', name: 'Housing' },
  { id: 'utilities', name: 'Utilities' },
  { id: 'entertainment', name: 'Entertainment' },
  { id: 'shopping', name: 'Shopping' },
  { id: 'health', name: 'Healthcare' },
  { id: 'education', name: 'Education' },
  { id: 'travel', name: 'Travel' },
  { id: 'other', name: 'Other' },
];

const dateFormats = [
  { id: 'MM/dd/yyyy', label: 'MM/DD/YYYY (US)', example: '05/25/2023' },
  { id: 'dd/MM/yyyy', label: 'DD/MM/YYYY (UK/EU)', example: '25/05/2023' },
  { id: 'yyyy-MM-dd', label: 'YYYY-MM-DD (ISO)', example: '2023-05-25' },
  { id: 'MMMM d, yyyy', label: 'Month D, YYYY', example: 'May 25, 2023' },
  { id: 'd MMMM yyyy', label: 'D Month YYYY', example: '25 May 2023' },
];

const PersonalizationSettings: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [dateFormat, setDateFormat] = useState<string>('MM/dd/yyyy');
  
  useEffect(() => {
    // Load saved personalization settings
    const loadSettings = () => {
      // Load custom category names
      const savedCategories = localStorage.getItem('spendwise-custom-categories');
      if (savedCategories) {
        setCategories(JSON.parse(savedCategories));
      } else {
        setCategories(defaultCategories);
      }
      
      // Load theme preference
      const savedTheme = localStorage.getItem('spendwise-theme');
      setDarkMode(savedTheme === 'dark');
      
      // Load date format preference
      const savedDateFormat = localStorage.getItem('spendwise-date-format');
      if (savedDateFormat) {
        setDateFormat(savedDateFormat);
      }
    };
    
    loadSettings();
  }, []);
  
  const handleCategoryNameChange = (id: string, customName: string) => {
    setCategories(categories.map(cat => 
      cat.id === id ? { ...cat, customName } : cat
    ));
  };
  
  const handleResetCategory = (id: string) => {
    setCategories(categories.map(cat => 
      cat.id === id ? { ...cat, customName: undefined } : cat
    ));
  };
  
  const handleThemeChange = (isDark: boolean) => {
    setDarkMode(isDark);
    
    // In a real implementation, this would also apply the theme to the app
    document.documentElement.classList.toggle('dark', isDark);
  };
  
  const handleDateFormatChange = (format: string) => {
    setDateFormat(format);
  };
  
  const saveSettings = () => {
    // Save custom category names
    localStorage.setItem('spendwise-custom-categories', JSON.stringify(categories));
    
    // Save theme preference
    localStorage.setItem('spendwise-theme', darkMode ? 'dark' : 'light');
    
    // Save date format preference
    localStorage.setItem('spendwise-date-format', dateFormat);
    
    toast.success('Personalization settings saved');
  };
  
  return (
    <div className="space-y-4">
      <Tabs defaultValue="theme">
        <TabsList className="grid grid-cols-3 mb-4">
          <TabsTrigger value="theme">
            <Paintbrush className="h-4 w-4 mr-2" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="categories">
            <Tag className="h-4 w-4 mr-2" />
            Categories
          </TabsTrigger>
          <TabsTrigger value="dateformat">
            <CalendarClock className="h-4 w-4 mr-2" />
            Date Format
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="theme" className="space-y-4">
          <AppearanceSettings 
            darkMode={darkMode}
            handleThemeChange={handleThemeChange}
          />
        </TabsContent>
        
        <TabsContent value="categories" className="space-y-4">
          <CategorySettings 
            categories={categories}
            handleCategoryNameChange={handleCategoryNameChange}
            handleResetCategory={handleResetCategory}
          />
        </TabsContent>
        
        <TabsContent value="dateformat" className="space-y-4">
          <DateFormatSettings 
            dateFormat={dateFormat}
            dateFormats={dateFormats}
            handleDateFormatChange={handleDateFormatChange}
          />
        </TabsContent>
      </Tabs>
      
      <Separator />
      
      <Button
        onClick={saveSettings}
        className="w-full bg-spendwise-blue hover:bg-spendwise-darkBlue"
      >
        <Save className="h-4 w-4 mr-2" />
        Save Preferences
      </Button>
    </div>
  );
};

export default PersonalizationSettings;
