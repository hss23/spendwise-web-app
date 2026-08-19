import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BadgeDollarSign, Loader2, TriangleAlert, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useAcceptInvite, useInvitePreview } from '@/hooks/api/useGroupInvite';
import { toast } from 'sonner';

/**
 * Public landing page for a group invite link. Opened cold from a shared URL,
 * so it renders standalone with no app chrome and works logged out.
 */
const GroupInvite: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { preview, isLoading, isError } = useInvitePreview(token);
  const acceptInvite = useAcceptInvite();

  const join = () => {
    if (!token) return;
    acceptInvite.mutate(token, {
      onSuccess: (result) => {
        toast.success('You joined the group');
        navigate(`/groups/${result.groupId}`, { replace: true });
      },
    });
  };

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-gradient-to-br from-spendwise-blue to-spendwise-darkBlue flex items-center justify-center p-6 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute right-[-10%] top-[-15%] h-80 w-80 rounded-full bg-white/5" />
        <div className="absolute bottom-[-20%] left-[-10%] h-72 w-72 rounded-full bg-white/5" />
      </div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
      >
        {children}
      </motion.div>
    </div>
  );

  if (isLoading) {
    return shell(
      <div className="flex flex-col items-center gap-3 py-6">
        <Loader2 className="h-7 w-7 animate-spin text-spendwise-blue" />
        <p className="text-sm text-spendwise-gray">Loading invite…</p>
      </div>,
    );
  }

  if (isError || !preview) {
    return shell(
      <div className="text-center">
        <TriangleAlert className="mx-auto mb-3 h-10 w-10 text-destructive" />
        <h1 className="mb-1 text-lg font-semibold text-spendwise-darkGray">Invite not found</h1>
        <p className="mb-5 text-sm text-spendwise-gray">
          This invite link is invalid or has expired. Ask whoever shared it for a new one.
        </p>
        <Button asChild className="w-full">
          <Link to="/">Go to SpendWise</Link>
        </Button>
      </div>,
    );
  }

  const inviteReturnPath = `/invite/groups/${token}`;

  return shell(
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-spendwise-blue">
        <BadgeDollarSign className="h-6 w-6 text-white" />
      </div>

      <p className="text-sm text-spendwise-gray">You've been invited to join</p>
      <h1 className="mt-1 text-xl font-bold text-spendwise-darkGray">{preview.name}</h1>
      {preview.description && (
        <p className="mt-1 text-sm text-spendwise-gray">{preview.description}</p>
      )}

      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-spendwise-lightGray px-3 py-1 text-xs text-spendwise-darkGray">
        <Users className="h-3.5 w-3.5" />
        {preview.memberCount} {preview.memberCount === 1 ? 'member' : 'members'}
      </div>

      {isAuthenticated ? (
        <Button className="mt-6 w-full" onClick={join} disabled={acceptInvite.isPending}>
          {acceptInvite.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Join Group
        </Button>
      ) : (
        <div className="mt-6 space-y-2">
          {/* ?redirect= brings them straight back here after authenticating. */}
          <Button
            className="w-full"
            onClick={() =>
              navigate(`/login?mode=signup&redirect=${encodeURIComponent(inviteReturnPath)}`)
            }
          >
            Sign up to join
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => navigate(`/login?redirect=${encodeURIComponent(inviteReturnPath)}`)}
          >
            I already have an account
          </Button>
        </div>
      )}
    </div>,
  );
};

export default GroupInvite;
