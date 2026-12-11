import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Ticket, ArrowRight, ShieldCheck } from 'lucide-react';
import { getMyBookings, cancelBooking } from '@/api/bookings.api';
import { formatDateTime, formatPrice } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';

export function BookingsPage() {
  const queryClient = useQueryClient();
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);

  const { data: bookings, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['bookings'],
    queryFn: getMyBookings,
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['events', 'featured'] });
      setCancelConfirmId(null);
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12">
        <Container className="flex h-screen items-center justify-center">
          <div className="h-8 w-32 animate-pulse rounded bg-white/[0.05]" />
        </Container>
      </div>
    );
  }

  if (isError || !bookings) {
    return (
      <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12">
        <Container>
          <div className="rounded-[20px] border border-white/10 bg-[#0e1424] px-6 py-16 text-center">
            <ShieldCheck size={32} strokeWidth={1.75} className="mx-auto mb-4 text-[#8b93ff]" />
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-semibold text-white">Couldn't load bookings</h2>
            <p className="mt-2 text-sm leading-[1.75] text-[#9aa4bf]">{error?.message || 'Unknown error'}</p>
            <button
              onClick={() => refetch()}
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-semibold text-[#a5b4fc] transition hover:bg-white/[0.07]"
            >
              <ArrowRight size={16} strokeWidth={1.75} />
              Retry
            </button>
          </div>
        </Container>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12">
        <Container>
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
            <div>
              <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-white">My bookings</h2>
              <p className="mt-1 text-sm text-muted">Manage your tickets and upcoming events</p>
            </div>
          </div>
          <div className="rounded-[20px] border border-white/10 bg-[#0e1424] px-6 py-16 text-center">
            <Ticket size={40} strokeWidth={1.75} className="mx-auto mb-4 text-[#8b93ff]" />
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-semibold text-white">No bookings yet</h2>
            <p className="mt-2 max-w-md mx-auto text-sm leading-[1.75] text-[#9aa4bf]">
              You haven't booked any events yet. Browse upcoming events and grab your tickets.
            </p>
            <div className="mt-8">
              <LinkButton to="/" variant="primary" size="md">
                Browse events
              </LinkButton>
            </div>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12">
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
          <div>
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-white">My bookings</h2>
            <p className="mt-1 text-sm text-[#9aa4bf]">Manage your tickets and upcoming events</p>
          </div>
        </div>

        <div className="rounded-[20px] border border-white/10 bg-[#11182a] overflow-hidden shadow-md">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 bg-[#0e1424]/50">
                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Event</th>
                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Date & time</th>
                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Tickets</th>
                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7] text-right">Total</th>
                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7] text-center">Status</th>
                <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {bookings.map((b) => {
                const canCancel = b.status === 'CONFIRMED' && new Date(b.event!.eventDateTime) > new Date();

                return (
                  <tr key={b.id} className="hover:bg-[#151e34] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">
                          <Ticket size={18} strokeWidth={1.75} className="text-[#a5b4fc]" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{b.event!.name}</p>
                          <p className="text-xs text-[#7f8ca7]">{b.event!.venue}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#a6b2ca]">
                      <p>{formatDateTime(b.event!.eventDateTime)}</p>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-white">{b.tickets}</td>
                    <td className="px-6 py-4 text-sm font-medium text-[#f5c26b] text-right">{formatPrice(b.totalPrice)}</td>
                    <td className="px-6 py-4 text-center">
                      <Badge variant="success" size="sm">{b.status}</Badge>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {canCancel ? (
                        cancelConfirmId === b.id ? (
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-[#a5b4fc] animate-pulse">Cancelling...</span>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCancelConfirmId(b.id)}
                          >
                            Cancel
                          </Button>
                        )
                      ) : (
                        <Badge variant="info" size="sm">Cannot cancel</Badge>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {cancelConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setCancelConfirmId(null)}>
            <div className="bg-[#11182a] rounded-[24px] border border-white/10 p-8 w-full max-w-md shadow-[0_24px_60px_rgba(0,0,0,0.4)]" onClick={(e) => e.stopPropagation()}>
              <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-white mb-6">Cancel booking?</h3>
              <p className="text-sm text-[#a6b2ca] mb-6">This will release your seats back to the event. This action cannot be undone.</p>
              <div className="flex gap-3">
                <Button variant="ghost" size="md" onClick={() => setCancelConfirmId(null)} className="flex-1">
                  Keep booking
                </Button>
                <Button
                  variant="outline"
                  size="md"
                  disabled={cancelMutation.isPending}
                  onClick={() => cancelMutation.mutate(cancelConfirmId!)}
                  className="flex-1 text-rose-400 hover:text-rose-300 border-rose-500/30 hover:border-rose-500"
                >
                  {cancelMutation.isPending ? 'Cancelling...' : 'Yes, cancel'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}