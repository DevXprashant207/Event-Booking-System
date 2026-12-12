/** Account registration page with client-side validation and friendly API errors. */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Mail, Lock, Ticket, User } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { googleAuthUrl } from '@/api/auth.api';
import { getApiErrorMessage } from '@/lib/api';

export function RegisterPage() {
  const { register: authRegister, isLoading: authLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    setIsSubmitting(true);
    try {
      await authRegister({ name, email, password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err));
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
          <h2 className="font-display text-xl font-bold text-white">Create an account</h2>
          <p className="mt-2 text-sm text-[#9aa4bf]">Join Eventix to start booking events</p>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/[0.06] px-4 py-3 text-sm text-rose-300 mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Full name"
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<User size={16} strokeWidth={1.75} />}
            required
          />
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
            placeholder="At least 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock size={16} strokeWidth={1.75} />}
            required
          />
          <Button type="submit" variant="primary" size="md" className="w-full" disabled={isSubmitting || authLoading}>
            {isSubmitting || authLoading ? 'Creating account...' : 'Create account'}
          </Button>
        </form>

        <div className="mt-8 relative">
          <div className="relative flex items-center justify-center">
            <span className="absolute inset-0 flex items-center"><span className="w-full border-t border-white/[0.08]"></span></span>
            <span className="relative bg-[#070b14] px-4 text-xs font-semibold text-[#7f8ca7]">Or continue with</span>
          </div>
          <Button type="button" variant="outline" size="md" className="w-full mt-4" onClick={handleGoogle} disabled={isSubmitting || authLoading}>
            Sign up with Google
          </Button>
        </div>

        <p className="mt-8 text-center text-sm text-[#9aa4bf]">
          Already have an account?{' '}
          <Link to="/login" className="text-[#a5b4fc] font-medium hover:text-white">Sign in</Link>
        </p>
      </Container>
    </div>
  );
}
