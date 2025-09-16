
import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import CategorySettingsComponent from '@/components/personalization/CategorySettings';
import BaseHeader from '@/components/ui/BaseHeader';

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

const CategorySettings: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);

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
  
  const saveSettings = () => {
    // Save custom category names
    localStorage.setItem('spendwise-custom-categories', JSON.stringify(categories));
    toast.success('Category settings saved');
  };

  return (
    <div className="min-h-screen bg-spendwise-offWhite">
      <BaseHeader 
        title="Category Settings" 
        backTo="/settings"
        gradient={false}
      />

      <div className="container max-w-4xl mx-auto py-6 px-4">
        <div className="bg-card rounded-lg border shadow-sm p-6">
          <CategorySettingsComponent 
            categories={categories}
            handleCategoryNameChange={handleCategoryNameChange}
            handleResetCategory={handleResetCategory}
          />
          
          <Separator className="my-6" />
          
          <Button
            onClick={saveSettings}
            className="w-full bg-spendwise-blue hover:bg-spendwise-darkBlue"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Categories
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CategorySettings;
