
import React from 'react';

interface AppearanceSettingsProps {
  darkMode?: boolean;
  handleThemeChange?: (isDark: boolean) => void;
}

const AppearanceSettings: React.FC<AppearanceSettingsProps> = () => {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium">App Appearance</h3>
        <p className="text-xs text-muted-foreground">
          Manage the visual appearance of SpendWise
        </p>
      </div>
      
      {/* Placeholder for future appearance settings */}
      <div className="p-4 bg-muted/40 rounded-md text-center">
        <p className="text-sm text-muted-foreground">
          More appearance options coming soon
        </p>
      </div>
    </div>
  );
};

export default AppearanceSettings;
