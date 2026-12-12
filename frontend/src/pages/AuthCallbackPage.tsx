import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '@/lib/api';
import { getMe } from '@/api/auth.api';
import { Container } from '@/components/ui/Container';

export function AuthCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const oauthError = params.get('oauthError');
    if (oauthError) {
      navigate(`/login?oauthError=${encodeURIComponent(oauthError)}`, { replace: true });
      return;
    }
    // Cookie-based flow: backend sets HttpOnly cookie then redirects here.
    (async () => {
      try {
        await getMe();
        // notify other tabs (storage event) that auth is ready
        try {
          localStorage.setItem('etbs_auth_sync', JSON.stringify({ type: 'login', at: Date.now() }));
        } catch { /* ignore */ }
        navigate('/', { replace: true });
      } catch (err) {
        setError(getApiErrorMessage(err));
      }
    })();
  }, [params, navigate]);

  return (
    <div className="bg-[#070b14] pt-[72px]">
      <Container className="py-16 md:py-24">
        <div className="mx-auto max-w-md text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8b93ff]">Signing you in</p>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.02em] text-white">Completing Google sign-in</h1>
          <p className="mt-4 text-sm leading-7 text-[#9aa4bf]">
            {error ? error : 'Please wait a moment while we finish setting up your session.'}
          </p>
        </div>
      </Container>
    </div>
  );
}
