import { Link } from 'react-router-dom';
import { ArrowRight, Play, ShieldCheck, Zap, Star } from 'lucide-react';
import { HeroVisual } from './HeroVisual';
import { IMAGES } from '@/assets/images';

export function HeroSection() {
  return (
    <section className="grain relative isolate overflow-hidden bg-[#070b14]">
      {/* Background photo + overlays */}
      <div className="absolute inset-0 -z-10">
        <img
          src={IMAGES.hero.concertCrowd}
          alt={IMAGES.hero.alt}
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

      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 pb-28 pt-32 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-6 lg:px-8 lg:pb-36 lg:pt-36">
        {/* Left */}
        <div className="relative z-10 max-w-[640px]">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#c7d2e8] backdrop-blur">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#8b5cf6] shadow-[0_0_0_4px_rgba(139,92,246,0.15)]" />
            Live experiences, beautifully booked
          </p>

          <h1 className="mt-7 font-display text-[clamp(2.75rem,7vw,5.6rem)] font-bold leading-[1.02] tracking-[-0.035em] text-[#f5f7fb]">
            Discover moments
            <span className="mt-1 block">
              worth{' '}
              <span className="bg-gradient-to-r from-[#a5b4fc] via-[#c4b5fd] to-[#f0c989] bg-clip-text font-serif italic tracking-[-0.01em] text-transparent pr-2">
                remembering.
              </span>
            </span>
          </h1>

          <p className="mt-7 max-w-[560px] text-[17px] leading-[1.75] text-[#b8c4da] sm:text-lg">
            From sold-out concerts to intimate theatre nights—find extraordinary events and book your seat in seconds, with a platform built for the moments that matter.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/events"
              className="group relative inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-7 py-4 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(99,102,241,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(99,102,241,0.45)]"
            >
              <span className="absolute inset-x-0 top-0 h-px rounded-t-xl bg-white/35" />
              Explore Events
              <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
            <a
              href="#how-it-works"
              className="group inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-4 text-sm font-semibold text-[#e6ebf5] backdrop-blur transition-all duration-200 hover:bg-white/[0.07]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white transition group-hover:bg-white/15">
                <Play size={12} className="ml-0.5 fill-current" />
              </span>
              Watch how it works
            </a>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/[0.08] pt-7 text-[13px] text-[#9aa8c5]">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400"><ShieldCheck size={15} /></span>
              <span>Secure checkout</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#6366f1]/10 text-[#a5b4fc]"><Zap size={15} /></span>
              <span>Instant confirmation</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#f5c26b]/10 text-[#f5c26b]"><Star size={15} /></span>
              <span>4.9/5 from real fans</span>
            </div>
          </div>
        </div>

        {/* Right: 3D ticket */}
        <div className="relative z-10 lg:pl-4">
          <HeroVisual />
        </div>
      </div>

      {/* bottom fade into page */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#070b14] to-transparent" />
    </section>
  );
}
