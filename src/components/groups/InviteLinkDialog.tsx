import React, { useEffect, useState } from 'react';
import { Copy, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateInviteLink } from '@/hooks/api/useGroups';
import { toast } from 'sonner';

interface InviteLinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
}

const InviteLinkDialog: React.FC<InviteLinkDialogProps> = ({ open, onOpenChange, groupId }) => {
  const createLink = useCreateInviteLink(groupId);
  const [token, setToken] = useState<string | null>(null);

  // Fetch on open rather than on mount - the dialog is always rendered, so
  // mounting would mint a token for every group the user merely visits.
  useEffect(() => {
    if (!open || token) return;
    createLink.mutate(undefined, {
      onSuccess: (result) => setToken(result.token),
    });
    // createLink is recreated each render; depending on it would loop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const link = token ? `${window.location.origin}/invite/groups/${token}` : '';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success('Invite link copied');
    } catch {
      // Clipboard access can be blocked (insecure origin, denied permission).
      toast.error('Could not copy - select the link and copy it manually.');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite to this group</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="invite-link">Shareable link</Label>
            {token ? (
              <div className="flex gap-2">
                <Input id="invite-link" readOnly value={link} className="font-mono text-xs" />
                <Button type="button" variant="outline" size="icon" onClick={copy} title="Copy link">
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex h-10 items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating link…
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            Anyone with this link can see the group name and join it. They'll be asked to sign in
            or create an account first — no SpendWise account needed up front.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InviteLinkDialog;
