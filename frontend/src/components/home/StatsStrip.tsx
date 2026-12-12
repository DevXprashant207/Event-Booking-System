/** Landing page stats/social-proof strip. */
import { useEffect, useState } from 'react';
import { Container } from '@/components/ui/Container';
import { listUpcomingEvents } from '@/api/events.api';

export function StatsStrip() {
  const [stats, setStats] = useState<{ value: string; label: string }[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    listUpcomingEvents()
      .then((events) => {
        if (!mounted) return;
        const totalSeats = events.reduce((sum, e) => sum + e.availableSeats, 0);
        const categories = new Set(events.map((e) => e.category));
        setStats([
          { value: String(events.length), label: 'Upcoming events' },
          { value: String(totalSeats), label: 'Seats available' },
          { value: String(categories.size), label: 'Categories' },
          { value: events.length > 0 ? 'Live' : '—', label: 'Now booking' },
        ]);
        setIsLoading(false);
      })
      .catch(() => {
        if (mounted) setIsLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  if (isLoading || !stats) {
    return (
      <section className="border-y border-white/[0.06] bg-[#0b1120]">
        <Container className="py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="px-6 py-4 text-center ${i > 0 ? 'md:border-l md:border-white/[0.08]' : ''}">
                <div className="h-10 w-24 animate-pulse rounded bg-white/[0.05]" />
                <div className="mt-2 h-4 w-32 animate-pulse rounded bg-white/[0.05]" />
              </div>
            ))}
          </div>
        </Container>
      </section>
    );
  }

  return (
    <section className="border-y border-white/[0.06] bg-[#0b1120]">
      <Container className="py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`px-6 py-4 text-center ${i > 0 ? 'md:border-l md:border-white/[0.08]' : ''}`}
            >
              <p className="font-['Plus_Jakarta_Sans'] text-3xl md:text-4xl font-bold tracking-tight text-white">
                {s.value}
              </p>
              <p className="mt-2 text-sm text-[#9aa4bf]">{s.label}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}