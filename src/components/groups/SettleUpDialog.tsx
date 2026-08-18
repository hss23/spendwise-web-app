import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GroupMember } from '@/api/groups';
import { useRecordSettlement } from '@/hooks/api/useGroups';
import { toast } from 'sonner';

interface SettleUpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  /** Every group member except the current user - you can only record that
   * you paid someone, never a third party. */
  payees: GroupMember[];
  currencySymbol: string;
  /** Pre-fills the dialog when opened from a suggested settlement chip. */
  prefill?: { to: string; amount: number };
}

const memberName = (m: GroupMember) => `${m.firstName} ${m.lastName}`;

const SettleUpDialog: React.FC<SettleUpDialogProps> = ({
  open,
  onOpenChange,
  groupId,
  payees,
  currencySymbol,
  prefill,
}) => {
  const recordSettlement = useRecordSettlement(groupId);
  const [to, setTo] = useState(prefill?.to ?? payees[0]?._id ?? '');
  const [amount, setAmount] = useState(prefill?.amount ? String(prefill.amount) : '');

  useEffect(() => {
    if (open) {
      setTo(prefill?.to ?? payees[0]?._id ?? '');
      setAmount(prefill?.amount ? String(prefill.amount) : '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, prefill]);

  const numericAmount = parseFloat(amount) || 0;
  const canSubmit = !!to && numericAmount > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    recordSettlement.mutate(
      { to, amount: numericAmount },
      {
        onSuccess: () => {
          toast.success('Settlement recorded');
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Record a payment</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label>You paid</Label>
            <Select value={to} onValueChange={setTo}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {payees.map((m) => (
                  <SelectItem key={m._id} value={m._id}>
                    {memberName(m)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settle-amount">Amount</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                {currencySymbol}
              </span>
              <Input
                id="settle-amount"
                type="number"
                step="0.01"
                min="0.01"
                className="pl-7"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            This just records that the payment happened outside the app (cash, Venmo, bank
            transfer...) - it updates the balance but doesn't move any money.
          </p>

          <DialogFooter>
            <Button type="submit" className="w-full" disabled={!canSubmit || recordSettlement.isPending}>
              Record Payment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SettleUpDialog;
