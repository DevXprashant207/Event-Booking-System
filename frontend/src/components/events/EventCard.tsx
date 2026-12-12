/** Event listing card with image, metadata, and availability/CTA state. */
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import type { EventItem } from '@/types/api';
import { formatDateTime, formatPrice } from '@/utils/format';
import { IMAGES } from '@/assets/images';
import { Badge } from '@/components/ui/Badge';
import { LinkButton } from '@/components/ui/LinkButton';

const CATEGORY_IMAGES: Record<string, string> = {
  concert: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1200&q=80',
  music: IMAGES.categories.music,
  conference: IMAGES.categories.tech,
  tech: IMAGES.categories.tech,
  sports: IMAGES.categories.sports,
  theatre: IMAGES.categories.theatre,
  theater: IMAGES.categories.theatre,
  comedy: IMAGES.categories.comedy,
  festival: IMAGES.categories.festivals,
  festivals: IMAGES.categories.festivals,
};

function imageForCategory(category: string) {
  return CATEGORY_IMAGES[category.toLowerCase().trim()] || IMAGES.events.fallback;
}

export function EventCard({ event }: { event: EventItem }) {
  const soldOut = event.availableSeats <= 0;
  const low = !soldOut && event.availableSeats <= 20;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#11182a] shadow-[0_8px_30px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1.5 hover:border-white/[0.14] hover:shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-[#0e1424]">
        <img
          src={imageForCategory(event.category)}
          alt={`${event.name} event`}
          loading="lazy"
          width={1200}
          height={750}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#11182a] via-black/10 to-black/10" />
        <div className="absolute left-4 top-4 flex gap-2">
          <Badge variant="default" size="md">{event.category}</Badge>
        </div>
        <div className="absolute bottom-4 left-4">
          {soldOut ? (
            <Badge variant="danger" size="md">Sold out</Badge>
          ) : low ? (
            <Badge variant="warning" size="md">Only {event.availableSeats} left</Badge>
          ) : (
            <Badge variant="success" size="md">{event.availableSeats} seats available</Badge>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[11px] font-medium tracking-wide text-[#8f9bb6]">{formatDateTime(event.eventDateTime)}</p>
        <h3 className="mt-3 min-h-[56px] font-['Plus_Jakarta_Sans'] text-[1.25rem] font-semibold leading-[1.375] tracking-[-0.01em] text-white line-clamp-2">
          {event.name}
        </h3>
        <div className="mt-4 space-y-2 text-sm text-[#a6b2ca]">
          <p className="flex items-center gap-2.5">
            <MapPin size={20} strokeWidth={1.75} className="shrink-0 text-[#7c88a5]" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2.5">
            <CalendarDays size={20} strokeWidth={1.75} className="shrink-0 text-[#7c88a5]" />
            <span className="truncate">{formatDateTime(event.eventDateTime)}</span>
          </p>
        </div>

        <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/10 pt-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#7f8ca7]">From</p>
            <p className="mt-1 font-['Plus_Jakarta_Sans'] text-xl font-semibold text-[#f5c26b]">{formatPrice(event.ticketPrice)}</p>
          </div>
          <LinkButton
            to={`/events/${event.id}`}
            variant="outline"
            size="md"
            className="shrink-0"
          >
            View details
            <ArrowRight size={20} strokeWidth={1.75} className="transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          </LinkButton>
        </div>
      </div>
    </article>
  );
}