import React, { useEffect, useMemo, useState } from 'react';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { GroupMember, equalSplit } from '@/api/groups';
import { useAddGroupExpense } from '@/hooks/api/useGroups';
import { toast } from 'sonner';

interface AddExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  members: GroupMember[];
  currentUserId: string;
  currencySymbol: string;
}

const memberName = (m: GroupMember) => `${m.firstName} ${m.lastName}`;

const AddExpenseDialog: React.FC<AddExpenseDialogProps> = ({
  open,
  onOpenChange,
  groupId,
  members,
  currentUserId,
  currencySymbol,
}) => {
  const addExpense = useAddGroupExpense(groupId);

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState(currentUserId);
  const [splitMode, setSplitMode] = useState<'EQUAL' | 'CUSTOM'>('EQUAL');
  const [participants, setParticipants] = useState<Set<string>>(new Set(members.map((m) => m._id)));
  const [customAmounts, setCustomAmounts] = useState<Record<string, string>>({});

  // Reset the form each time the dialog opens, rather than carrying state
  // from whatever was last entered (or left half-filled) into a fresh add.
  useEffect(() => {
    if (open) {
      setDescription('');
      setAmount('');
      setPaidBy(currentUserId);
      setSplitMode('EQUAL');
      setParticipants(new Set(members.map((m) => m._id)));
      setCustomAmounts({});
    }
  }, [open, currentUserId, members]);

  const numericAmount = parseFloat(amount) || 0;
  const participantIds = useMemo(() => [...participants], [participants]);

  const equalShares = useMemo(
    () => equalSplit(numericAmount, participantIds),
    [numericAmount, participantIds],
  );

  const customTotal = useMemo(
    () =>
      Math.round(
        participantIds.reduce((sum, id) => sum + (parseFloat(customAmounts[id]) || 0), 0) * 100,
      ) / 100,
    [participantIds, customAmounts],
  );
  const customRemainder = Math.round((numericAmount - customTotal) * 100) / 100;

  const toggleParticipant = (memberId: string) => {
    setParticipants((prev) => {
      const next = new Set(prev);
      if (next.has(memberId)) {
        next.delete(memberId);
      } else {
        next.add(memberId);
      }
      return next;
    });
  };

  const canSubmit =
    description.trim().length > 0 &&
    numericAmount > 0 &&
    participantIds.length > 0 &&
    (splitMode === 'EQUAL' || Math.abs(customRemainder) < 0.01);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) {
      if (splitMode === 'CUSTOM' && Math.abs(customRemainder) >= 0.01) {
        toast.error(`Splits must add up to the total - ${currencySymbol}${customRemainder.toFixed(2)} unaccounted for`);
      }
      return;
    }

    const splits =
      splitMode === 'EQUAL'
        ? equalShares
        : participantIds.map((user) => ({ user, amount: parseFloat(customAmounts[user]) || 0 }));

    addExpense.mutate(
      {
        description: description.trim(),
        amount: numericAmount,
        paidBy,
        splitType: splitMode,
        splits,
      },
      {
        onSuccess: () => {
          toast.success('Expense added');
          onOpenChange(false);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add a group expense</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="expense-description">What was it for?</Label>
            <Input
              id="expense-description"
              placeholder="Dinner, cab, hotel..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="expense-amount">Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                  {currencySymbol}
                </span>
                <Input
                  id="expense-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="pl-7"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Paid by</Label>
              <Select value={paidBy} onValueChange={setPaidBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {members.map((m) => (
                    <SelectItem key={m._id} value={m._id}>
                      {m._id === currentUserId ? 'You' : memberName(m)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Split</Label>
              <div className="flex rounded-md border overflow-hidden text-xs">
                <button
                  type="button"
                  className={`px-3 py-1 ${splitMode === 'EQUAL' ? 'bg-spendwise-blue text-white' : 'bg-white text-spendwise-gray'}`}
                  onClick={() => setSplitMode('EQUAL')}
                >
                  Equal
                </button>
                <button
                  type="button"
                  className={`px-3 py-1 ${splitMode === 'CUSTOM' ? 'bg-spendwise-blue text-white' : 'bg-white text-spendwise-gray'}`}
                  onClick={() => setSplitMode('CUSTOM')}
                >
                  Custom
                </button>
              </div>
            </div>

            <div className="space-y-2 rounded-lg border p-3">
              {members.map((m) => {
                const isChecked = participants.has(m._id);
                const equalShare = equalShares.find((s) => s.user === m._id)?.amount ?? 0;
                return (
                  <div key={m._id} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={isChecked}
                        onCheckedChange={() => toggleParticipant(m._id)}
                      />
                      <span className="text-sm">
                        {m._id === currentUserId ? 'You' : memberName(m)}
                      </span>
                    </div>

                    {isChecked && splitMode === 'EQUAL' && (
                      <span className="text-sm text-muted-foreground">
                        {currencySymbol}
                        {equalShare.toFixed(2)}
                      </span>
                    )}

                    {isChecked && splitMode === 'CUSTOM' && (
                      <div className="relative w-24">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">
                          {currencySymbol}
                        </span>
                        <Input
                          type="number"
                          step="0.01"
                          className="pl-6 h-8 text-sm"
                          value={customAmounts[m._id] ?? ''}
                          onChange={(e) =>
                            setCustomAmounts((prev) => ({ ...prev, [m._id]: e.target.value }))
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {splitMode === 'CUSTOM' && numericAmount > 0 && (
              <p
                className={`text-xs ${Math.abs(customRemainder) < 0.01 ? 'text-spendwise-success' : 'text-destructive'}`}
              >
                {Math.abs(customRemainder) < 0.01
                  ? 'Splits match the total.'
                  : `${currencySymbol}${customRemainder.toFixed(2)} left to assign`}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="submit" className="w-full" disabled={!canSubmit || addExpense.isPending}>
              Add Expense
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddExpenseDialog;
