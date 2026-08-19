import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Link2, Plus, Trash2, UserMinus, UserPlus, Receipt, Scale } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/contexts/AuthContext';
import {
  useGroup,
  useGroupExpenses,
  useGroupBalances,
  useSettlements,
  useDeleteGroupExpense,
  useRemoveMember,
  useDeleteGroup,
} from '@/hooks/api/useGroups';
import { GroupMember } from '@/api/groups';
import { getCurrencySymbol } from '@/utils/CurrencyUtils';
import AddExpenseDialog from '@/components/groups/AddExpenseDialog';
import AddMemberDialog from '@/components/groups/AddMemberDialog';
import InviteLinkDialog from '@/components/groups/InviteLinkDialog';
import SettleUpDialog from '@/components/groups/SettleUpDialog';
import { toast } from 'sonner';

const memberName = (m: GroupMember) => `${m.firstName} ${m.lastName}`;
const initials = (m: GroupMember) => `${m.firstName[0] ?? ''}${m.lastName[0] ?? ''}`.toUpperCase();

const GroupDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const currentUserId = user?.id ?? '';
  const currencySymbol = getCurrencySymbol(localStorage.getItem('spendwise-currency') || 'USD');

  const { group, isLoading: groupLoading } = useGroup(id);
  const { expenses } = useGroupExpenses(id);
  const { balances } = useGroupBalances(id);
  const { settlements } = useSettlements(id);
  const deleteExpense = useDeleteGroupExpense(id ?? '');
  const removeMember = useRemoveMember(id ?? '');
  const deleteGroup = useDeleteGroup();

  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showInviteLink, setShowInviteLink] = useState(false);
  const [settlePrefill, setSettlePrefill] = useState<{ to: string; amount: number } | undefined>();
  const [showSettle, setShowSettle] = useState(false);

  if (groupLoading || !group) {
    return (
      <div className="min-h-screen bg-spendwise-offWhite flex items-center justify-center">
        <p className="text-spendwise-gray">Loading group...</p>
      </div>
    );
  }

  const isCreator =
    (typeof group.createdBy === 'string' ? group.createdBy : group.createdBy._id) ===
    currentUserId;

  const openSettleFor = (to: string, amount: number) => {
    setSettlePrefill({ to, amount });
    setShowSettle(true);
  };

  const handleRemoveMember = (memberId: string) => {
    removeMember.mutate(memberId, {
      onSuccess: () => toast.success('Member removed'),
    });
  };

  const handleDeleteGroup = () => {
    deleteGroup.mutate(group._id, {
      onSuccess: () => {
        toast.success('Group deleted');
        navigate('/groups');
      },
    });
  };

  const payees = group.members.filter((m) => m._id !== currentUserId);

  return (
    <div className="min-h-screen bg-spendwise-offWhite pb-20 lg:pb-8">
      <motion.div
        className="bg-white p-4 shadow-sm flex items-center justify-between sticky top-0 z-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center min-w-0">
          <Link to="/groups" className="mr-4 shrink-0">
            <ArrowLeft className="w-6 h-6 text-spendwise-darkGray" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold text-spendwise-darkGray truncate">
              {group.name}
            </h1>
            {group.description && (
              <p className="text-xs text-spendwise-gray truncate">{group.description}</p>
            )}
          </div>
        </div>

        {isCreator && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-destructive shrink-0">
                <Trash2 className="w-5 h-5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this group?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes "{group.name}" for everyone. Expense and settlement history is
                  kept for reference but the group will no longer be listed for any member.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteGroup}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </motion.div>

      <div className="p-6">
        {/* Members */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center -space-x-2">
            {group.members.map((m) => (
              <div key={m._id} className="group relative">
                <Avatar className="border-2 border-white h-9 w-9">
                  <AvatarFallback className="bg-spendwise-blue/10 text-spendwise-blue text-xs font-medium">
                    {initials(m)}
                  </AvatarFallback>
                </Avatar>
                {isCreator && m._id !== currentUserId && (
                  <button
                    onClick={() => handleRemoveMember(m._id)}
                    className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow opacity-0 group-hover:opacity-100 transition-opacity"
                    title={`Remove ${memberName(m)}`}
                  >
                    <UserMinus className="w-3 h-3 text-destructive" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowInviteLink(true)}>
              <Link2 className="w-4 h-4 mr-1.5" />
              Invite
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowAddMember(true)}>
              <UserPlus className="w-4 h-4 mr-1.5" />
              Add
            </Button>
          </div>
        </div>

        <Tabs defaultValue="expenses">
          <TabsList className="w-full mb-4 grid grid-cols-2">
            <TabsTrigger value="expenses">
              <Receipt className="w-4 h-4 mr-1.5" />
              Expenses
            </TabsTrigger>
            <TabsTrigger value="balances">
              <Scale className="w-4 h-4 mr-1.5" />
              Balances
            </TabsTrigger>
          </TabsList>

          <TabsContent value="expenses" className="space-y-3">
            <Button className="w-full" onClick={() => setShowAddExpense(true)}>
              <Plus className="w-4 h-4 mr-1.5" />
              Add Expense
            </Button>

            {expenses.length === 0 ? (
              <div className="text-center text-spendwise-gray py-10">
                <Receipt className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No expenses yet</p>
              </div>
            ) : (
              expenses.map((expense) => (
                <div
                  key={expense._id}
                  className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium text-spendwise-darkGray">{expense.description}</p>
                      <p className="text-xs text-spendwise-gray mt-0.5">
                        {expense.paidBy._id === currentUserId ? 'You' : memberName(expense.paidBy)} paid ·{' '}
                        {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <p className="font-semibold text-spendwise-darkGray">
                        {currencySymbol}
                        {expense.amount.toFixed(2)}
                      </p>
                      <button
                        onClick={() =>
                          deleteExpense.mutate(expense._id, {
                            onSuccess: () => toast.success('Expense deleted'),
                          })
                        }
                        className="text-xs text-destructive hover:underline mt-1"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {expense.splits.map((split) => (
                      <span
                        key={split.user._id}
                        className="text-xs bg-spendwise-lightGray/60 text-spendwise-darkGray rounded-full px-2 py-0.5"
                      >
                        {split.user._id === currentUserId ? 'You' : split.user.firstName}: {currencySymbol}
                        {split.amount.toFixed(2)}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </TabsContent>

          <TabsContent value="balances" className="space-y-4">
            <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4">
              <h3 className="text-sm font-semibold text-spendwise-darkGray mb-3">Who stands where</h3>
              <div className="space-y-2">
                {balances?.balances.map(({ user: member, netAmount }) => {
                  const isMe = member._id === currentUserId;
                  return (
                    <div key={member._id} className="flex items-center justify-between">
                      <span className="text-sm text-spendwise-darkGray">
                        {isMe ? 'You' : memberName(member)}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          netAmount > 0.01
                            ? 'text-spendwise-success'
                            : netAmount < -0.01
                              ? 'text-destructive'
                              : 'text-spendwise-gray'
                        }`}
                      >
                        {netAmount > 0.01 &&
                          `${isMe ? 'are' : 'is'} owed ${currencySymbol}${netAmount.toFixed(2)}`}
                        {netAmount < -0.01 &&
                          `owe${isMe ? '' : 's'} ${currencySymbol}${Math.abs(netAmount).toFixed(2)}`}
                        {Math.abs(netAmount) <= 0.01 && 'settled up'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {!!balances?.suggestedSettlements.length && (
              <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4">
                <h3 className="text-sm font-semibold text-spendwise-darkGray mb-3">
                  Suggested settle-up
                </h3>
                <div className="space-y-2">
                  {balances.suggestedSettlements.map((s, i) => {
                    const isMe = s.from._id === currentUserId;
                    return (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-sm text-spendwise-darkGray">
                          {isMe ? 'You' : s.from.firstName} owe{isMe ? '' : 's'}{' '}
                          {s.to._id === currentUserId ? 'you' : s.to.firstName} {currencySymbol}
                          {s.amount.toFixed(2)}
                        </span>
                        {isMe && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openSettleFor(s.to._id, s.amount)}
                          >
                            Settle
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setSettlePrefill(undefined);
                setShowSettle(true);
              }}
            >
              Record a Payment
            </Button>

            {settlements.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-spendwise-lightGray/50 p-4">
                <h3 className="text-sm font-semibold text-spendwise-darkGray mb-3">History</h3>
                <div className="space-y-2">
                  {settlements.map((s) => (
                    <div key={s._id} className="text-sm text-spendwise-gray flex justify-between">
                      <span>
                        {s.from._id === currentUserId ? 'You' : s.from.firstName} paid{' '}
                        {s.to._id === currentUserId ? 'you' : s.to.firstName}
                      </span>
                      <span className="text-spendwise-darkGray font-medium">
                        {currencySymbol}
                        {s.amount.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <AddExpenseDialog
        open={showAddExpense}
        onOpenChange={setShowAddExpense}
        groupId={group._id}
        members={group.members}
        currentUserId={currentUserId}
        currencySymbol={currencySymbol}
      />
      <AddMemberDialog open={showAddMember} onOpenChange={setShowAddMember} groupId={group._id} />
      <InviteLinkDialog
        open={showInviteLink}
        onOpenChange={setShowInviteLink}
        groupId={group._id}
      />
      <SettleUpDialog
        open={showSettle}
        onOpenChange={setShowSettle}
        groupId={group._id}
        payees={payees}
        currencySymbol={currencySymbol}
        prefill={settlePrefill}
      />
    </div>
  );
};

export default GroupDetail;
