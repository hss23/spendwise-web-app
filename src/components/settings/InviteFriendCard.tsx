import React from 'react';
import { Copy, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

/**
 * A personal signup link. Deliberately client-side only - the ?ref= value is
 * read by the landing page purely to acknowledge the invite, and nothing
 * tracks or rewards it. (The rewards mechanic belongs to the disabled premium
 * subscription system in components/premium/ReferralCard.tsx, left untouched.)
 */
const InviteFriendCard: React.FC = () => {
  const { user } = useAuth();
  const link = `${window.location.origin}/?ref=${user?.id ?? ''}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Invite link copied');
    } catch {
      toast.error('Could not copy that link.');
    }
  };

  return (
    <Card className="mb-6">
      <CardContent className="flex items-center justify-between gap-4 p-4">
        <div className="flex items-center min-w-0">
          <div className="bg-primary/10 p-2 rounded-full shrink-0">
            <Gift className="h-5 w-5 text-primary" />
          </div>
          <div className="ml-3 min-w-0">
            <h3 className="font-medium">Invite a friend</h3>
            <p className="text-sm text-muted-foreground truncate">
              Share SpendWise with your personal link
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={copy} className="shrink-0">
          <Copy className="h-4 w-4 mr-1.5" />
          Copy link
        </Button>
      </CardContent>
    </Card>
  );
};

export default InviteFriendCard;
