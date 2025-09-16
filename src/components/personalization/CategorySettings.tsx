
import React from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface Category {
  id: string;
  name: string;
  customName?: string;
}

interface CategorySettingsProps {
  categories: Category[];
  handleCategoryNameChange: (id: string, customName: string) => void;
  handleResetCategory: (id: string) => void;
}

const CategorySettings: React.FC<CategorySettingsProps> = ({
  categories,
  handleCategoryNameChange,
  handleResetCategory,
}) => {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground mb-2">
        Customize category names to match your preferences
      </p>
      
      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
        {categories.map((category) => (
          <div key={category.id} className="flex items-end gap-2">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground block mb-1">
                {category.name}
              </label>
              <Input
                value={category.customName || ''}
                onChange={(e) => handleCategoryNameChange(category.id, e.target.value)}
                placeholder={`Custom name for ${category.name}`}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleResetCategory(category.id)}
              className="mb-[1px]"
              disabled={!category.customName}
            >
              Reset
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategorySettings;
