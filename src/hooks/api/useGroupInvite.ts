import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { acceptGroupInvite, fetchInvitePreview } from '../../api/groups';

/**
 * Kept out of useGroups.ts on purpose: these are consumed by the public
 * /invite/groups/:token page, which runs for logged-out visitors. The hooks in
 * useGroups.ts gate on AuthService.isAuthenticated(), which would make the
 * preview never load for exactly the people invites are aimed at.
 */

export const groupInviteQueryKey = (token: string) => ['group-invite', token] as const;

export const useInvitePreview = (token: string | undefined) => {
  const query = useQuery({
    queryKey: groupInviteQueryKey(token ?? ''),
    queryFn: () => fetchInvitePreview(token as string),
    enabled: !!token,
    // A 404 means the token is bad; retrying cannot change that.
    retry: false,
  });

  return { ...query, preview: query.data };
};

export const useAcceptInvite = () =>
  useMutation({
    mutationFn: (token: string) => acceptGroupInvite(token),
    onError: (error: Error) => toast.error(error?.message || 'Could not join that group.'),
  });
