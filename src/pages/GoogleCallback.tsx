import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Landing spot for the backend's Google OAuth redirect. The token arrives as
 * a query param; this page trades it for a hydrated session and gets the user
 * out of here immediately.
 */
const GoogleCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();
  const [error, setError] = useState<string | null>(null);
  // StrictMode double-invokes effects in dev; without this the token would be
  // exchanged twice, issuing a redundant profile fetch.
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const token = searchParams.get('token');
    if (!token) {
      setError('Google sign-in did not return a token.');
      return;
    }

    loginWithToken(token)
      // `replace` so the token-bearing URL is not left in browser history.
      .then(() => navigate('/dashboard', { replace: true }))
      .catch(() => navigate('/login', { replace: true }));
  }, [searchParams, loginWithToken, navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-spendwise-offWhite flex items-center justify-center p-6">
        <div className="bg-card rounded-lg border shadow-sm p-6 max-w-sm w-full text-center">
          <TriangleAlert className="h-10 w-10 text-destructive mx-auto mb-3" />
          <h1 className="text-lg font-semibold mb-1">Sign-in failed</h1>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <Button asChild className="w-full">
            <Link to="/login">Back to login</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-spendwise-offWhite flex flex-col items-center justify-center gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-spendwise-blue" />
      <p className="text-sm text-spendwise-gray">Finishing sign-in…</p>
    </div>
  );
};

export default GoogleCallback;
