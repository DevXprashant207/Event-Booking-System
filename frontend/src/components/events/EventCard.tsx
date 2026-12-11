import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, MapPin } from 'lucide-react';
import type { EventItem } from '@/types/api';
import { formatDateTime, formatPrice } from '@/utils/format';
import { IMAGES } from '@/assets/images';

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
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11182a] shadow-[0_8px_30px_rgba(0,0,0,0.2)] transition-all duration-300 hover:-translate-y-1.5 hover:border-white/[0.14] hover:shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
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
          <span className="inline-flex rounded-full border border-white/10 bg-black/25 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white backdrop-blur-md">
            {event.category}
          </span>
        </div>
        <div className="absolute bottom-4 left-4">
          <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium backdrop-blur-md ${soldOut ? 'bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/20' : low ? 'bg-amber-400/15 text-amber-200 ring-1 ring-amber-300/20' : 'bg-emerald-400/15 text-emerald-200 ring-1 ring-emerald-300/20'}`}>
            {soldOut ? 'Sold out' : low ? `Only ${event.availableSeats} left` : `${event.availableSeats} seats available`}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-medium tracking-wide text-[#8f9bb6]">{formatDateTime(event.eventDateTime)}</p>
        <h3 className="mt-3 font-display text-xl font-semibold leading-snug tracking-[-0.01em] text-white">
          {event.name}
        </h3>
        <div className="mt-4 space-y-2 text-sm text-[#a6b2ca]">
          <p className="flex items-center gap-2"><MapPin size={14} className="shrink-0 text-[#7c88a5]" />{event.venue}</p>
          <p className="flex items-center gap-2"><CalendarDays size={14} className="shrink-0 text-[#7c88a5]" />{formatDateTime(event.eventDateTime)}</p>
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#7f8ca7]">From</p>
            <p className="mt-1 font-display text-lg font-semibold text-[#f5c26b]">{formatPrice(event.ticketPrice)}</p>
          </div>
          <Link
            to={`/events/${event.id}`}
            className="group/btn inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/[0.08]"
          >
            View details
            <ArrowRight size={14} className="transition-transform duration-200 group-hover/btn:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
