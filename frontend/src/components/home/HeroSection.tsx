import { ArrowRight, Play, ShieldCheck, Zap, Star } from 'lucide-react';
import { HeroVisual } from './HeroVisual';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';
import { IconWrapper } from '@/components/ui/IconWrapper';

/** Landing hero: primary marketing copy, CTA actions, and 3D ticket visual. */
export function HeroSection() {
  return (
    <section className="grain relative isolate overflow-hidden bg-[#070b14]">
      {/* Background photo + overlays */}
      <div className="absolute inset-0 -z-10">
        <img
          src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1800&q=80"
          alt="Concert crowd under dramatic stage lights at a live music event"
          width={1800}
          height={1200}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover object-center opacity-[0.38]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070b14] via-[#070b14]/92 to-[#070b14]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-transparent to-[#070b14]/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_70%_40%,rgba(99,102,241,0.18),transparent_60%)]" />
      </div>

      <Container className="relative z-10 grid min-h-[calc(100svh-72px)] grid-cols-1 items-center gap-12 pb-24 pt-28 lg:grid-cols-12 lg:gap-8 lg:pb-28 lg:pt-24">
        {/* Left: Copy */}
        <div className="max-w-[620px] lg:col-span-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c7d2e8] backdrop-blur">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#8b5cf6] shadow-[0_0_0_4px_rgba(139,92,246,0.15)]" />
            Live experiences, beautifully booked
          </p>

          <h1 className="mt-6 max-w-[620px] font-['Plus_Jakarta_Sans'] text-[clamp(40px,5.2vw,76px)] font-bold leading-[1.05] tracking-[-0.03em] text-white">
            <span className="block">Discover moments</span>
            <span className="block">
              worth{' '}
              <span className="bg-gradient-to-r from-[#a5b4fc] via-[#c4b5fd] to-[#f0c989] bg-clip-text pr-2 font-serif italic tracking-[-0.01em] text-transparent">
                remembering.
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-[540px] text-base leading-[1.75] text-[#9aa4bf] sm:text-base">
            From sold-out concerts to intimate theatre nights—find extraordinary events and book your seat in seconds, with a platform built for the moments that matter.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <LinkButton to="/events" variant="primary" size="md">
              Explore Events
              <ArrowRight size={20} strokeWidth={1.75} className="transition-transform duration-200 group-hover:translate-x-1" />
            </LinkButton>
            <LinkButton href="#how-it-works" variant="secondary" size="md">
              <IconWrapper size="sm" variant="default">
                <Play size={12} className="ml-0.5 fill-current" />
              </IconWrapper>
              Watch how it works
            </LinkButton>
          </div>

          <div className="mt-16 flex flex-wrap items-center gap-x-10 gap-y-4 border-t border-white/[0.08] pt-10">
            <div className="flex items-center gap-3">
              <IconWrapper size="md" variant="emerald">
                <ShieldCheck size={20} strokeWidth={1.75} />
              </IconWrapper>
              <span className="text-[13px] text-[#9aa4bf]">Secure checkout</span>
            </div>
            <div className="flex items-center gap-3">
              <IconWrapper size="md" variant="accent">
                <Zap size={20} strokeWidth={1.75} />
              </IconWrapper>
              <span className="text-[13px] text-[#9aa4bf]">Instant confirmation</span>
            </div>
            <div className="flex items-center gap-3">
              <IconWrapper size="md" variant="gold">
                <Star size={20} strokeWidth={1.75} />
              </IconWrapper>
              <span className="text-[13px] text-[#9aa4bf]">Loved by fans</span>
            </div>
          </div>
        </div>

        {/* Right: 3D ticket */}
        <div className="relative z-10 lg:col-span-6 lg:pl-4">
          <HeroVisual />
        </div>
      </Container>

      {/* bottom fade into page */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070b14] to-transparent" />
    </section>
  );
}