import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { Calendar, Search } from 'lucide-react';
import { searchEvents } from '@/api/events.api';
import { EventCard } from '@/components/events/EventCard';
import { EventCardSkeleton } from '@/components/events/EventCardSkeleton';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { LinkButton } from '@/components/ui/LinkButton';

export function EventsPage() {
  const [searchParams] = useSearchParams();
  const name = searchParams.get('name') || '';
  const venue = searchParams.get('venue') || '';
  const category = searchParams.get('category') || '';
  const dateFrom = searchParams.get('dateFrom') || '';
  const dateTo = searchParams.get('dateTo') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['events', 'search', { name, venue, category, dateFrom, dateTo, minPrice, maxPrice }],
    queryFn: () =>
      searchEvents({
        name: name || undefined,
        venue: venue || undefined,
        category: category || undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
      }),
    enabled: true,
  });

  const events = data ?? [];

  return (
    <Section className="bg-[#070b14]">
      <SectionHeading
        eyebrow="Explore events"
        title="Find your next experience"
        description="Discover events happening near you with real-time seat availability."
      />

      <div className="mt-12 rounded-[20px] border border-white/10 bg-[#121a2d]/80 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-2xl">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-6">
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 w-full md:w-auto">
            <Search size={18} strokeWidth={1.75} className="text-[#8b5cf6]" />
            <input
              type="text"
              value={name}
              onChange={(e) => {
                const sp = new URLSearchParams(searchParams);
                sp.set('name', e.target.value);
                window.location.search = sp.toString();
              }}
              placeholder="Search events by name or venue"
              className="bg-transparent text-sm text-white placeholder:text-[#6f7c97] outline-none w-full"
            />
          </div>
          <LinkButton to="/" variant="ghost" size="sm">
            Clear filters
          </LinkButton>
        </div>
      </div>

      {isError && (
        <div className="mt-8 rounded-[20px] border border-amber-500/20 bg-amber-500/[0.06] px-6 py-4 text-sm text-amber-200">
          <p className="font-medium">Couldn't load events</p>
          <p className="mt-1 text-amber-200/80">{error?.message || 'Unknown error'}</p>
          <button
            onClick={() => refetch()}
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 text-xs font-semibold text-[#a5b4fc] transition hover:bg-white/[0.07]"
          >
            <Search size={14} strokeWidth={1.75} />
            Retry
          </button>
        </div>
      )}

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && Array.from({ length: 6 }).map((_, i) => <EventCardSkeleton key={i} />)}
        {!isLoading && !isError && events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
        {!isLoading && !isError && events.length === 0 && (
          <div className="col-span-3 mt-12 rounded-[20px] border border-white/10 bg-[#0e1424] px-6 py-16 text-center">
            <Calendar size={32} strokeWidth={1.75} className="mx-auto mb-4 text-[#8b93ff]" />
            <p className="font-['Plus_Jakarta_Sans'] text-xl font-semibold text-white">No events found</p>
            <p className="mt-2 max-w-md mx-auto text-sm leading-[1.75] text-[#9aa4bf]">
              Try adjusting your search filters or browse all upcoming events.
            </p>
          </div>
        )}
      </div>
    </Section>
  );
}