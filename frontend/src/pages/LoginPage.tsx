/** Email/password login page with OAuth error mapping and Google sign-in entry point. */
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Mail, Lock, Ticket } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { getApiErrorMessage } from '@/lib/api';
import { googleAuthUrl } from '@/api/auth.api';

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  OAUTH_NOT_CONFIGURED: 'Google sign-in is not available right now.',
  OAUTH_INVALID_REQUEST: 'Google sign-in could not be completed. Please try again.',
  OAUTH_INVALID_STATE: 'Your Google sign-in session expired. Please try again.',
  OAUTH_AUTH_FAILED: 'Google sign-in failed. Please try again.',
  OAUTH_EMAIL_NOT_VERIFIED: 'Your Google email must be verified before signing in.',
  OAUTH_ACCOUNT_CONFLICT: 'This Google account conflicts with an existing account. Please sign in with your email and password.',
};

export function LoginPage() {
  const { login: authLogin, isLoading: authLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const oauthCode = params.get('oauthError');
  const oauthError = oauthCode ? (OAUTH_ERROR_MESSAGES[oauthCode] || 'Google sign-in failed. Please try again.') : '';
  const error = submitError || oauthError;

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setIsSubmitting(true);
    try {
      await authLogin({ email, password });
      navigate('/', { replace: true });
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogle = () => {
    window.location.href = googleAuthUrl();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#070b14] px-6 sm:px-10 pt-[72px]">
      <Container className="max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white mb-4 mx-auto shadow-[0_8px_24px_rgba(99,102,241,0.35)]">
            <Ticket size={20} strokeWidth={1.75} />
          </div>
          <h2 className="font-display text-xl font-bold text-white">Welcome back</h2>
          <p className="mt-2 text-sm text-[#9aa4bf]">Sign in to your Eventix account</p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] px-4 py-3 text-sm text-rose-300 mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail size={16} strokeWidth={1.75} />}
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock size={16} strokeWidth={1.75} />}
            required
          />
          <Button type="submit" variant="primary" size="md" className="w-full" disabled={isSubmitting || authLoading}>
            {isSubmitting || authLoading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="mt-8 relative">
          <div className="relative flex items-center justify-center">
            <span className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/[0.08]"></span></span>
            <span className="relative bg-[#070b14] px-4 text-xs font-semibold text-[#7f8ca7]">Or continue with</span>
          </div>
          <Button type="button" variant="outline" size="md" className="w-full mt-4" onClick={handleGoogle} disabled={isSubmitting || authLoading}>
            Sign in with Google
          </Button>
        </div>

        <p className="mt-8 text-center text-sm text-[#9aa4bf]">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#a5b4fc] font-medium hover:text-white">Create one</Link>
        </p>
      </Container>
    </div>
  );
}
