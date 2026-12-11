import { lazy, Suspense } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const HeroTicketScene = lazy(() => import('@/components/three/HeroTicketScene'));

function TicketPoster() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative w-full max-w-[520px] rotate-[-3deg] rounded-[22px] border border-white/12 bg-[linear-gradient(160deg,rgba(30,42,72,0.95),rgba(14,20,36,0.96))] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur">
        <div className="absolute right-[28%] top-0 bottom-0 border-l border-dashed border-white/15" />
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8ea2ff]">Eventix Live</p>
        <p className="mt-4 font-display text-[2rem] font-bold tracking-[-0.02em] text-white">Midnight Echo Tour</p>
        <p className="mt-2 text-sm text-[#a8b6d8]">Grand Arena, Mumbai</p>
        <div className="mt-10 grid grid-cols-3 gap-4 text-xs">
          <div><p className="text-[#7f8fb3] tracking-[0.1em]">DATE</p><p className="mt-1.5 text-sm text-[#eef2ff]">31 DEC 2026</p></div>
          <div><p className="text-[#7f8fb3] tracking-[0.1em]">TIME</p><p className="mt-1.5 text-sm text-[#eef2ff]">8:00 PM</p></div>
          <div><p className="text-[#7f8fb3] tracking-[0.1em]">GATE</p><p className="mt-1.5 text-sm text-[#eef2ff]">A-12 / 07</p></div>
        </div>
        <div className="absolute right-6 top-6 rounded-lg border border-[#8b5cf6]/40 bg-[#8b5cf6]/15 px-3 py-1.5 text-xs font-semibold tracking-[0.12em] text-[#efe8ff]">VIP</div>
        <div className="absolute right-8 bottom-10 text-center">
          <p className="text-sm font-semibold tracking-[0.08em] text-white">ADMIT ONE</p>
          <div className="mt-4 space-y-1">
            {[...Array(6)].map((_, i) => <div key={i} className="mx-auto h-[2px] bg-white/60" style={{ width: `${40 + (i % 3) * 12}px` }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroVisual() {
  const reducedMotion = usePrefersReducedMotion();
  const webglOk = typeof window !== 'undefined' && !!window.WebGLRenderingContext;
  const show3d = !reducedMotion && webglOk;

  return (
    <div className="relative mx-auto w-full max-w-[680px]">
      {/* glow behind ticket */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.28),transparent_68%)] blur-2xl" />
      <div className="pointer-events-none absolute right-[10%] top-[10%] h-40 w-40 rounded-full bg-[#8b5cf6]/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[10%] left-[8%] h-32 w-32 rounded-full bg-[#f5c26b]/10 blur-3xl" />

      <div className="relative h-[380px] w-full sm:h-[460px] lg:h-[520px]">
        {show3d ? (
          <Suspense fallback={<TicketPoster />}>
            <HeroTicketScene />
          </Suspense>
        ) : (
          <TicketPoster />
        )}
      </div>

      {/* floating glass chips */}
      <div className="pointer-events-none absolute left-0 top-[14%] hidden rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:block">
        <p className="text-[11px] text-[#9aa4bf]">Live right now</p>
        <p className="mt-1 text-sm font-semibold text-white">🔥 2.4k booked today</p>
      </div>
      <div className="pointer-events-none absolute -right-2 bottom-[18%] hidden rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:block">
        <p className="text-[11px] text-[#9aa4bf]">Trusted by fans</p>
        <p className="mt-1 text-sm font-semibold text-white"><span className="text-[#f5c26b]">★ 4.9</span> rated experience</p>
      </div>
    </div>
  );
}
