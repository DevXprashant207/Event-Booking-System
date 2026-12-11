import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Mail, Lock, Ticket } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { getApiError } from '@/lib/api';
import { googleAuthUrl } from '@/api/auth.api';

export function LoginPage() {
  const { login: authLogin, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await authLogin({ email, password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getApiError(err).message || 'Login failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogle = () => {
    window.location.href = googleAuthUrl();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ink px-6 sm:px-10">
      <Container className="max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white mb-4 mx-auto shadow-[0_8px_24px_rgba(99,102,241,0.35)]">
            <Ticket size={20} strokeWidth={1.75} />
          </div>
          <h2 className="font-display text-xl font-bold text-white">Welcome back</h2>
          <p className="mt-2 text-sm text-muted">Sign in to your Eventix account</p>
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
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-muted cursor-pointer">
              <input type="checkbox" className="rounded border-white/10 bg-ink-2 text-[#6366f1] focus:ring-[#6366f1]" />
              Remember me
            </label>
            <a href="#" className="text-sm text-[#a5b4fc] hover:text-white">Forgot password?</a>
          </div>
          <Button type="submit" variant="primary" size="md" className="w-full" disabled={isSubmitting || authLoading}>
            {isSubmitting || authLoading ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>

        <div className="mt-8 relative">
          <div className="relative flex items-center justify-center">
            <span className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/[0.08]"></span></span>
            <span className="relative px-4 text-xs font-semibold text-[#7f8ca7]">Or continue with</span>
          </div>
          <Button type="button" variant="outline" size="md" className="w-full mt-4" onClick={handleGoogle} disabled={isSubmitting || authLoading}>
            Sign in with Google
          </Button>
        </div>

        <p className="mt-8 text-center text-sm text-muted">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#a5b4fc] font-medium hover:text-white">Create one</Link>
        </p>
      </Container>
    </div>
  );
}