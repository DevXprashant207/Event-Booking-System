/** Simple 404 page for unknown client routes. */
import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';

export function NotFoundPage() {
  return (
    <div className="bg-[#070b14] pt-[72px]">
      <Container className="py-16 md:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8b93ff]">404</p>
          <h1 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white">Page not found</h1>
          <p className="mt-4 text-base leading-7 text-[#9aa4bf]">The page you’re looking for doesn’t exist or hasn’t been built yet.</p>
          <Link to="/" className="mt-8 inline-flex h-12 items-center rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-6 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(99,102,241,0.28)] transition hover:-translate-y-0.5">
            Go home
          </Link>
        </div>
      </Container>
    </div>
  );
}
