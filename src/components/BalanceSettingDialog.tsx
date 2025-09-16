import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { DollarSign } from 'lucide-react';

interface BalanceSettingDialogProps {
  currentBalance: number;
  currencySymbol: string;
  onUpdateBalance: (newBalance: number) => void;
  children: React.ReactNode;
}

const BalanceSettingDialog: React.FC<BalanceSettingDialogProps> = ({
  currentBalance,
  currencySymbol,
  onUpdateBalance,
  children
}) => {
  const [balance, setBalance] = useState(currentBalance.toString());
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newBalance = parseFloat(balance);
    
    if (isNaN(newBalance) || newBalance < 0) {
      return;
    }
    
    onUpdateBalance(newBalance);
    setIsOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      setBalance(currentBalance.toString());
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            Set Total Balance
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="balance">
              Current Balance ({currencySymbol})
            </Label>
            <Input
              id="balance"
              type="number"
              step="0.01"
              min="0"
              placeholder="Enter your total balance"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="text-right"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Update Balance
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BalanceSettingDialog;