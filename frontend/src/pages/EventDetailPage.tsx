import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Calendar, MapPin, Ticket, X, Plus, Minus, Clock } from 'lucide-react';
import { getEvent, bookTickets } from '@/api/events.api';
import { formatDateTime, formatPrice } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';

export function EventDetailPage() {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ['event', id],
    queryFn: () => getEvent(id!),
    enabled: !!id,
  });

  const bookMutation = useMutation({
    mutationFn: () => bookTickets(id!, { tickets: quantity }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events', 'featured'] });
      queryClient.invalidateQueries({ queryKey: ['event', id] });
      setIsBookingOpen(false);
      setQuantity(1);
    },
  });

  if (isLoading) {
    return (
      <Section className="bg-[#070b14]">
        <Container className="flex h-screen items-center justify-center">
          <div className="h-8 w-32 animate-pulse rounded bg-white/[0.05]" />
        </Container>
      </Section>
    );
  }

  if (isError || !event) {
    return (
      <Section className="bg-[#070b14]">
        <Container>
          <div className="rounded-[20px] border border-white/10 bg-[#0e1424] px-6 py-16 text-center">
            <X size={32} strokeWidth={1.75} className="mx-auto mb-4 text-[#8b93ff]" />
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-semibold text-white">Event not found</h2>
            <p className="mt-2 text-sm leading-[1.75] text-[#9aa4bf]">The event you're looking for doesn't exist or has been removed.</p>
            <LinkButton to="/" variant="primary" size="md" className="mt-8">
              Browse events
            </LinkButton>
          </div>
        </Container>
      </Section>
    );
  }

  const soldOut = event.availableSeats <= 0;
  const pastEvent = new Date(event.eventDateTime) <= new Date();
  const canBook = !soldOut && !pastEvent;
  const totalPrice = event.ticketPrice * quantity;
  const maxSeats = event.availableSeats;

  return (
    <Section className="bg-[#070b14]">
      <Container className="lg:grid lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <div className="relative aspect-[16/10] rounded-[20px] overflow-hidden bg-[#0e1424]">
            <img
              src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=1600&q=80"
              alt={event.name}
              loading="lazy"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-transparent to-transparent" />
            <div className="absolute left-6 top-6 flex gap-2">
              <Badge variant="default" size="md">{event.category}</Badge>
              {soldOut && <Badge variant="danger" size="md">Sold out</Badge>}
            </div>
          </div>
        </div>

        <div className="mt-8 lg:mt-0 lg:col-span-5 lg:pl-10 space-y-8">
          <div>
            <SectionHeading
              eyebrow="Event details"
              title={event.name}
              description={event.venue}
            />
            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3">
                <Calendar size={20} strokeWidth={1.75} className="shrink-0 text-[#8b5cf6] mt-0.5" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Date & time</p>
                  <p className="text-sm font-medium text-white">{formatDateTime(event.eventDateTime)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={20} strokeWidth={1.75} className="shrink-0 text-[#8b5cf6] mt-0.5" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Venue</p>
                  <p className="text-sm font-medium text-white">{event.venue}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Ticket size={20} strokeWidth={1.75} className="shrink-0 text-[#8b5cf6] mt-0.5" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Event code</p>
                  <p className="text-sm font-medium text-[#a6b2ca]">{event.eventCode}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock size={20} strokeWidth={1.75} className="shrink-0 text-[#8b5cf6] mt-0.5" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Seats available</p>
                  <p className="text-sm font-medium text-white">{event.availableSeats}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#11182a] rounded-[20px] border border-white/10 p-6">
            <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-white">Ticket price</h3>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="font-['Plus_Jakarta_Sans'] text-2xl font-bold text-[#f5c26b]">{formatPrice(event.ticketPrice)}</span>
              <span className="text-sm text-[#9aa4bf]">per ticket</span>
            </div>
          </div>

          {!canBook && (
            <div className="rounded-[20px] border border-rose-500/20 bg-rose-500/[0.06] p-6">
              <p className="text-sm text-rose-200">
                {soldOut ? 'This event is sold out.' : 'Bookings are closed for this event.'}
              </p>
            </div>
          )}

          {canBook && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-['Plus_Jakarta_Sans'] text-sm font-semibold text-white">Quantity</h3>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus size={16} strokeWidth={1.75} />
                  </Button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => {
                      const v = Math.max(1, Math.min(maxSeats, parseInt(e.target.value) || 1));
                      setQuantity(v);
                    }}
                    className="w-12 h-10 rounded-xl border border-white/10 bg-white/[0.04] px-2 text-sm text-white text-center outline-none focus:border-[#6366f1]/60"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity((q) => Math.min(maxSeats, q + 1))}
                    disabled={quantity >= maxSeats}
                  >
                    <Plus size={16} strokeWidth={1.75} />
                  </Button>
                </div>
              </div>
              <div className="mt-4 bg-[#11182a] rounded-[20px] border border-white/10 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#9aa4bf]">Total</span>
                  <span className="font-['Plus_Jakarta_Sans'] font-bold text-white">{formatPrice(totalPrice)}</span>
                </div>
              </div>
              <Button
                variant="primary"
                size="lg"
                className="w-full mt-6"
                disabled={bookMutation.isPending}
                onClick={() => setIsBookingOpen(true)}
              >
                {bookMutation.isPending ? 'Processing...' : 'Book tickets'}
              </Button>
            </>
          )}
        </div>
      </Container>

      {isBookingOpen && canBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setIsBookingOpen(false)}>
          <div className="bg-[#11182a] rounded-[24px] border border-white/10 p-8 w-full max-w-md shadow-[0_24px_60px_rgba(0,0,0,0.4)]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-white">Confirm booking</h3>
              <button onClick={() => setIsBookingOpen(false)} className="rounded-full bg-white/[0.05] p-2 hover:bg-white/[0.1] transition">
                <X size={20} strokeWidth={1.75} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Event</p>
                <p className="text-sm font-medium text-white">{event.name}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Date & time</p>
                <p className="text-sm text-[#a6b2ca]">{formatDateTime(event.eventDateTime)}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Venue</p>
                <p className="text-sm text-[#a6b2ca]">{event.venue}</p>
              </div>
              <div className="bg-[#0e1424] rounded-[16px] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#9aa4bf]">Tickets × {quantity}</span>
                  <span className="font-['Plus_Jakarta_Sans'] font-bold text-white">{formatPrice(totalPrice)}</span>
                </div>
              </div>
              <div className="pt-4 border-t border-white/[0.08]">
                <p className="text-[11px] text-[#7f8ca7] mb-3">By booking, you agree to our terms.</p>
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  disabled={bookMutation.isPending}
                  onClick={() => bookMutation.mutate()}
                >
                  {bookMutation.isPending ? 'Booking...' : 'Confirm booking'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}