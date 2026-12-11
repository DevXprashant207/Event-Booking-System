import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';
import { listUpcomingEvents } from '@/api/events.api';
import { EventCard } from '@/components/events/EventCard';
import { EventCardSkeleton } from '@/components/events/EventCardSkeleton';
import { getApiErrorMessage } from '@/lib/api';

export function FeaturedEventsSection() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['events', 'featured'],
    queryFn: listUpcomingEvents,
  });
  const events = (data ?? []).slice(0, 3);

  return (
    <section className="bg-[#070b14] py-24 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8b93ff]">Featured events</p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
              Pick your next night out
            </h2>
            <p className="mt-4 text-base leading-7 text-[#9aa4bf]">
              Handpicked experiences happening soon. Real availability, effortless booking.
            </p>
          </div>
          <Link
            to="/events"
            className="group inline-flex items-center gap-2 self-start rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-semibold text-[#e6ebf5] transition hover:bg-white/[0.07]"
          >
            View all events
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {isError && (
          <div className="mt-10 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] px-5 py-4 text-sm text-amber-200">
            <p className="font-medium">Couldn’t load events right now</p>
            <p className="mt-1 text-amber-200/80">{getApiErrorMessage(error)}</p>
          </div>
        )}

        <div className="mt-12 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {isLoading && Array.from({ length: 3 }).map((_, i) => <EventCardSkeleton key={i} />)}
          {!isLoading && !isError && events.map((event) => <EventCard key={event.id} event={event} />)}
        </div>

        {!isLoading && !isError && events.length === 0 && (
          <div className="mt-12 rounded-3xl border border-white/[0.08] bg-[#0e1424] px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.05] text-[#8b93ff] ring-1 ring-white/10">
              <Calendar size={24} />
            </div>
            <p className="mt-6 font-display text-2xl font-semibold text-white">No upcoming events yet</p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#9aa4bf]">
              New experiences are on the way. Check back soon, or explore the events page for the latest updates.
            </p>
            <Link
              to="/events"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(99,102,241,0.28)] transition hover:-translate-y-0.5"
            >
              Browse events <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
