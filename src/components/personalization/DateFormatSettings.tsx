
import React from 'react';

interface DateFormat {
  id: string;
  label: string;
  example: string;
}

interface DateFormatSettingsProps {
  dateFormat: string;
  dateFormats: DateFormat[];
  handleDateFormatChange: (format: string) => void;
}

const DateFormatSettings: React.FC<DateFormatSettingsProps> = ({
  dateFormat,
  dateFormats,
  handleDateFormatChange,
}) => {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground mb-4">
        Choose your preferred date format for displaying dates throughout the application
      </p>
      
      <div className="grid gap-4">
        {dateFormats.map((format) => (
          <div
            key={format.id}
            className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
              dateFormat === format.id ? 'border-primary bg-primary/10' : 'hover:bg-accent/50'
            }`}
            onClick={() => handleDateFormatChange(format.id)}
          >
            <div>
              <p className="font-medium">{format.label}</p>
              <p className="text-sm text-muted-foreground">Example: {format.example}</p>
            </div>
            <div className={`w-4 h-4 rounded-full ${
              dateFormat === format.id ? 'bg-primary' : 'border border-muted'
            }`}></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DateFormatSettings;
