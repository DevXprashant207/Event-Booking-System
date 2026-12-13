/** Events listing page with URL-synced filters and animated grid states. */
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { listUpcomingEvents, searchEvents } from '@/api/events.api';
import { EventCard } from '@/components/events/EventCard';
import { EventCardSkeleton } from '@/components/events/EventCardSkeleton';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Button } from '@/components/ui/Button';
import { getApiErrorMessage } from '@/lib/api';

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [name, setName] = useState(searchParams.get('name') || '');
  const [venue, setVenue] = useState(searchParams.get('venue') || searchParams.get('location') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [dateFrom, setDateFrom] = useState(searchParams.get('dateFrom') || searchParams.get('date') || '');
  const [dateTo, setDateTo] = useState(searchParams.get('dateTo') || '');

  const filters = useMemo(() => ({
    name: searchParams.get('name') || undefined,
    venue: searchParams.get('venue') || searchParams.get('location') || undefined,
    category: searchParams.get('category') || undefined,
    dateFrom: searchParams.get('dateFrom') || searchParams.get('date') || undefined,
    dateTo: searchParams.get('dateTo') || undefined,
  }), [searchParams]);

  const hasFilters = !!(filters.name || filters.venue || filters.category || filters.dateFrom || filters.dateTo);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['events', 'browse', filters],
    queryFn: () => hasFilters ? searchEvents(filters) : listUpcomingEvents(),
  });

  const events = data ?? [];

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (name.trim()) sp.set('name', name.trim());
    if (venue.trim()) sp.set('venue', venue.trim());
    if (category.trim()) sp.set('category', category.trim());
    if (dateFrom) sp.set('dateFrom', dateFrom);
    if (dateTo) sp.set('dateTo', dateTo);
    setSearchParams(sp);
  };

  const clear = () => {
    setName(''); setVenue(''); setCategory(''); setDateFrom(''); setDateTo('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <Section className="bg-[#070b14] pt-28 md:pt-32">
      <SectionHeading
        eyebrow="Explore events"
        title="Find your next experience"
        description="Discover events happening soon with real-time availability."
      />

      <form onSubmit={onSubmit} className="mt-12 rounded-[20px] border border-white/10 bg-[#121a2d]/80 p-4 md:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)] backdrop-blur-2xl">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">Search</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Event name or keyword" className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white placeholder:text-[#6f7c97] outline-none focus:border-[#6366f1]/60" />
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">Category</span>
            <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g. music" className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white placeholder:text-[#6f7c97] outline-none focus:border-[#6366f1]/60" />
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">Venue</span>
            <input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="City or venue" className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white placeholder:text-[#6f7c97] outline-none focus:border-[#6366f1]/60" />
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">From</span>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none [color-scheme:dark] focus:border-[#6366f1]/60" />
          </label>
          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">To</span>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none [color-scheme:dark] focus:border-[#6366f1]/60" />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" variant="primary" size="md"><Search size={16} strokeWidth={1.75} /> Search</Button>
          <Button type="button" variant="ghost" size="md" onClick={clear}>Clear filters</Button>
        </div>
      </form>

      {isError && (
        <div className="mt-8 rounded-[20px] border border-amber-500/20 bg-amber-500/[0.06] px-6 py-4 text-sm text-amber-200">
          <p className="font-medium">Couldn’t load events</p>
          <p className="mt-1 text-amber-200/80">{getApiErrorMessage(error)}</p>
          <button onClick={() => refetch()} className="mt-4 inline-flex h-11 items-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold text-[#e6ebf5] hover:bg-white/[0.07]">Retry</button>
        </div>
      )}

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading && Array.from({ length: 6 }).map((_, i) => <EventCardSkeleton key={i} />)}
        {!isLoading && !isError && events.map((event) => <EventCard key={event.id} event={event} />)}
      </div>

      {!isLoading && !isError && events.length === 0 && (
        <div className="mt-12 rounded-[20px] border border-white/10 bg-[#0e1424] px-6 py-16 text-center">
          <Calendar size={32} strokeWidth={1.75} className="mx-auto mb-4 text-[#8b93ff]" />
          <p className="font-display text-xl font-semibold text-white">No events found</p>
          <p className="mt-2 mx-auto max-w-md text-sm leading-7 text-[#9aa4bf]">
            Try different filters or clear them to see all upcoming events.
          </p>
        </div>
      )}
    </Section>
  );
}
