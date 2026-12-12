/** Featured upcoming events section backed by live events API data. */
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Calendar } from 'lucide-react';
import { listUpcomingEvents } from '@/api/events.api';
import { EventCard } from '@/components/events/EventCard';
import { EventCardSkeleton } from '@/components/events/EventCardSkeleton';
import { getApiError } from '@/lib/api';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LinkButton } from '@/components/ui/LinkButton';

export function FeaturedEventsSection() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['events', 'featured'],
    queryFn: listUpcomingEvents,
  });
  const events = (data ?? []).slice(0, 3);

  return (
    <Section className="bg-[#070b14]">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-12">
        <SectionHeading
          eyebrow="Featured events"
          title="Pick your next night out"
          description="Handpicked experiences happening soon. Real availability, effortless booking."
        />
        <LinkButton to="/events" variant="outline" size="md" className="shrink-0">
          View all events
          <ArrowRight size={20} strokeWidth={1.75} className="transition-transform group-hover:translate-x-0.5" />
        </LinkButton>
      </div>

      {isError && (
        <div className="mb-12 rounded-[20px] border border-amber-500/20 bg-amber-500/[0.06] px-6 py-4 text-sm text-amber-200">
          <p className="font-medium">Couldn't load events right now</p>
          <p className="mt-1 text-amber-200/80">{getApiError(error).message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {isLoading && Array.from({ length: 3 }).map((_, i) => <EventCardSkeleton key={i} />)}
        {!isLoading && !isError && events.map((event) => <EventCard key={event.id} event={event} />)}
      </div>

      {!isLoading && !isError && events.length === 0 && (
        <div className="mt-12 rounded-[20px] border border-white/10 bg-[#0e1424] px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-white/[0.05] text-[#8b93ff] ring-1 ring-white/10">
            <Calendar size={24} strokeWidth={1.75} />
          </div>
          <p className="mt-6 font-['Plus_Jakarta_Sans'] text-2xl font-semibold text-white">No upcoming events yet</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-[1.75] text-[#9aa4bf]">
            New experiences are on the way. Check back soon, or explore the events page for the latest updates.
          </p>
          <LinkButton
            to="/events"
            variant="primary"
            size="md"
            className="mt-8"
          >
            Browse events <ArrowRight size={20} strokeWidth={1.75} />
          </LinkButton>
        </div>
      )}
    </Section>
  );
}