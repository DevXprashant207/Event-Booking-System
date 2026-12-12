/** Hero image/visual composition used in the landing hero. */
import { lazy, Suspense, useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { Badge } from '@/components/ui/Badge';
import { listUpcomingEvents } from '@/api/events.api';
import type { EventItem } from '@/types/api';

const HeroTicketScene = lazy(() => import('@/components/three/HeroTicketScene'));

function formatEventDateTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();
}

function formatEventTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }).toUpperCase();
}

interface TicketPosterProps {
  event: EventItem | null;
  isLoading: boolean;
}

function TicketPoster({ event, isLoading: _isLoading }: TicketPosterProps) {
  const title = event?.name || 'Midnight Echo Tour';
  const venue = event?.venue || 'Grand Arena, Mumbai';
  const date = event ? formatEventDateTime(event.eventDateTime) : '31 DEC 2026';
  const time = event ? formatEventTime(event.eventDateTime) : '8:00 PM';
  const seat = event ? `A-${(event.eventCode?.charCodeAt(0) || 12) % 20 + 1} / 07` : 'A-12 / 07';
  const eventCode = event?.eventCode || 'EVT-2026-00421';

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative w-full max-w-[520px] rounded-[20px] border border-white/12 bg-gradient-to-br from-[#1e2a48] to-[#0e1424] p-7 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur">
        <div className="grid grid-cols-[70%_auto_30%] gap-4">
          <div className="pr-4">
            <Badge variant="info" size="sm">Eventix Live</Badge>
            <h3 className="mt-4 font-['Plus_Jakarta_Sans'] text-2xl font-bold tracking-[-0.02em] text-white line-clamp-2">
              {title}
            </h3>
            <p className="mt-2 text-sm text-[#a8b6d8]">{venue}</p>

            <div className="mt-10 grid grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-[#7f8fb3] tracking-[0.1em] uppercase">DATE</p>
                <p className="mt-1.5 text-sm text-[#eef2ff]">{date}</p>
              </div>
              <div>
                <p className="text-[#7f8fb3] tracking-[0.1em] uppercase">TIME</p>
                <p className="mt-1.5 text-sm text-[#eef2ff]">{time}</p>
              </div>
              <div>
                <p className="text-[#7f8fb3] tracking-[0.1em] uppercase">SEAT</p>
                <p className="mt-1.5 text-sm text-[#eef2ff]">{seat}</p>
              </div>
            </div>

            <p className="mt-6 text-xs font-medium tracking-[0.15em] text-[#68789d]">NO. {eventCode}</p>
          </div>

          <div className="relative flex items-center justify-center">
            <div className="w-px h-full bg-gradient-to-b from-transparent via-white/20 to-transparent" />
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col gap-2">
              {[-0.66, -0.44, -0.22, 0, 0.22, 0.44, 0.66].map((y) => (
                <div key={y} className="w-1.5 h-1.5 rounded-full bg-[#0b1222] border border-white/10" style={{ transform: `translateY(${y * 24}px)` }} />
              ))}
            </div>
          </div>

          <div className="pl-4 flex flex-col items-center justify-between">
            <Badge variant="vip" size="sm" className="mt-2">VIP</Badge>

            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <p className="text-sm font-semibold tracking-[0.08em] text-white">ADMIT ONE</p>
              <div className="mt-4 space-y-1">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="mx-auto h-[2px] bg-white/60" style={{ width: `${40 + (i % 3) * 12}px` }} />
                ))}
              </div>
            </div>

            <div className="mb-2 flex gap-[3px]">
              {Array.from({ length: 22 }).map((_, i) => (
                <div
                  key={i}
                  className="h-8 bg-[#d7e2ff]/80"
                  style={{
                    width: i % 4 === 0 ? '5px' : i % 3 === 0 ? '3px' : '2px',
                  }}
                />
              ))}
            </div>
            <p className="text-[10px] tracking-[0.25em] text-[#8293b8]">{eventCode.replace(/[^0-9]/g, '').slice(0, 8) || '00421 8842'} 19</p>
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
  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    listUpcomingEvents()
      .then((events) => {
        if (mounted) {
          setEvent(events[0] ?? null);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setIsLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[620px]">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.28),transparent_68%)] blur-2xl" />
      <div className="pointer-events-none absolute right-[10%] top-[10%] h-40 w-40 rounded-full bg-[#8b5cf6]/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[10%] left-[8%] h-32 w-32 rounded-full bg-[#f5c26b]/10 blur-3xl" />

      <div className="relative h-[360px] w-full sm:h-[440px] lg:h-[500px]">
        {show3d ? (
          <Suspense fallback={<TicketPoster event={event} isLoading={isLoading} />}>
            <HeroTicketScene />
          </Suspense>
        ) : (
          <TicketPoster event={event} isLoading={isLoading} />
        )}
      </div>

      <div className="pointer-events-none absolute -left-4 top-[8%] hidden rounded-[20px] border border-white/10 bg-white/[0.06] px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.28)] backdrop-blur-xl md:block">
        <p className="text-[11px] text-[#9aa4bf]">Live right now</p>
        <p className="mt-1 text-[13px] font-semibold text-white">Event trending</p>
      </div>
      <div className="pointer-events-none absolute -right-4 bottom-[8%] hidden rounded-[20px] border border-white/10 bg-white/[0.06] px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.28)] backdrop-blur-xl md:block">
        <p className="text-[11px] text-[#9aa4bf]">Trusted by fans</p>
        <p className="mt-1 text-[13px] font-semibold text-white">Premium experience</p>
      </div>
    </div>
  );
}