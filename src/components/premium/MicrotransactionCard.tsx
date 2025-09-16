
import React from 'react';
import { ScanText, Currency, BarChart, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { MicrotransactionFeature } from '@/services/SubscriptionService';

interface MicrotransactionCardProps {
  feature: MicrotransactionFeature;
  isUnlocked: boolean;
  isProcessing: boolean;
  onSelect: (feature: MicrotransactionFeature) => void;
}

const MicrotransactionCard: React.FC<MicrotransactionCardProps> = ({ 
  feature, 
  isUnlocked,
  isProcessing, 
  onSelect 
}) => {
  const getIcon = () => {
    switch (feature.icon) {
      case 'ScanText': return <ScanText className="h-5 w-5 text-primary" />;
      case 'Currency': return <Currency className="h-5 w-5 text-primary" />;
      case 'BarChart': return <BarChart className="h-5 w-5 text-primary" />;
      default: return <CheckCircle2 className="h-5 w-5 text-primary" />;
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
    >
      <Card className={isUnlocked ? 'border-primary bg-primary/5' : ''}>
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              {getIcon()}
              <CardTitle className="text-base ml-2">{feature.name}</CardTitle>
            </div>
            <span className="font-bold">${feature.price}</span>
          </div>
          <CardDescription>{feature.description}</CardDescription>
        </CardHeader>
        <CardContent className="pt-0 pb-2">
          <div className="text-sm text-muted-foreground">
            <p>One-time purchase, never expires</p>
          </div>
        </CardContent>
        <CardFooter className="pt-2">
          <Button 
            className="w-full"
            disabled={isProcessing || isUnlocked}
            variant={isUnlocked ? "outline" : "default"}
            onClick={() => onSelect(feature)}
          >
            {isProcessing ? 'Processing...' : 
             isUnlocked ? 'Already Unlocked' : 'Unlock Feature'}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default MicrotransactionCard;
