/** Authenticated user's bookings dashboard (list + cancel action). */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Ticket, ArrowRight, ShieldCheck } from 'lucide-react';
import { getMyBookings, cancelBooking } from '@/api/bookings.api';
import { formatDateTime, formatPrice } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';
import { getApiErrorMessage } from '@/lib/api';

export function BookingsPage() {
  const queryClient = useQueryClient();
  const [cancelConfirmId, setCancelConfirmId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  const { data: bookings, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['bookings'],
    queryFn: getMyBookings,
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      setCancelConfirmId(null);
      setActionError('');
    },
    onError: (err) => setActionError(getApiErrorMessage(err)),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12 pt-28">
        <Container className="flex min-h-[40vh] items-center justify-center">
          <div className="h-8 w-32 animate-pulse rounded bg-white/[0.05]" />
        </Container>
      </div>
    );
  }

  if (isError || !bookings) {
    return (
      <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12 pt-28">
        <Container>
          <div className="rounded-[20px] border border-white/10 bg-[#0e1424] px-6 py-16 text-center">
            <ShieldCheck size={32} strokeWidth={1.75} className="mx-auto mb-4 text-[#8b93ff]" />
            <h2 className="font-display text-xl font-semibold text-white">Couldn't load bookings</h2>
            <p className="mt-2 text-sm leading-[1.75] text-[#9aa4bf]">{error ? getApiErrorMessage(error) : 'Something went wrong. Please try again.'}</p>
            <button onClick={() => refetch()} className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-semibold text-[#a5b4fc] transition hover:bg-white/[0.07]">
              <ArrowRight size={16} strokeWidth={1.75} />
              Retry
            </button>
          </div>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12 pt-28">
      <Container>
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">My bookings</h2>
            <p className="mt-1 text-sm text-[#9aa4bf]">Manage your tickets and upcoming events</p>
          </div>
        </div>

        {actionError && <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/[0.06] px-4 py-3 text-sm text-rose-300">{actionError}</div>}

        {bookings.length === 0 ? (
          <div className="rounded-[20px] border border-white/10 bg-[#0e1424] px-6 py-16 text-center">
            <Ticket size={40} strokeWidth={1.75} className="mx-auto mb-4 text-[#8b93ff]" />
            <h2 className="font-display text-xl font-semibold text-white">No bookings yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-[1.75] text-[#9aa4bf]">You haven't booked any events yet. Browse upcoming events and grab your tickets.</p>
            <div className="mt-8"><LinkButton to="/events" variant="primary" size="md">Browse events</LinkButton></div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-[20px] border border-white/10 bg-[#11182a] shadow-md">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0e1424]/50">
                    <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Event</th>
                    <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Date & time</th>
                    <th className="px-6 py-4 text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Tickets</th>
                    <th className="px-6 py-4 text-right text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Total</th>
                    <th className="px-6 py-4 text-center text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Status</th>
                    <th className="px-6 py-4 text-center text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {bookings.map((b) => {
                    const eventTime = b.event?.eventDateTime ? new Date(b.event.eventDateTime) : null;
                    const canCancel = b.status === 'CONFIRMED' && !!eventTime && eventTime > new Date();
                    return (
                      <tr key={b.id} className="transition-colors hover:bg-[#151e34]">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">
                              <Ticket size={18} strokeWidth={1.75} className="text-[#a5b4fc]" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-white">{b.event?.name ?? 'Event'}</p>
                              <p className="text-xs text-[#7f8ca7]">{b.event?.venue ?? '-'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#a6b2ca]">{eventTime ? formatDateTime(b.event!.eventDateTime) : '-'}</td>
                        <td className="px-6 py-4 text-sm font-medium text-white">{b.tickets}</td>
                        <td className="px-6 py-4 text-right text-sm font-medium text-[#f5c26b]">{formatPrice(b.totalPrice)}</td>
                        <td className="px-6 py-4 text-center">
                          <Badge variant={b.status === 'CONFIRMED' ? 'success' : 'info'} size="sm">{b.status}</Badge>
                        </td>
                        <td className="px-6 py-4 text-center">
                          {canCancel ? (
                            <Button variant="outline" size="sm" onClick={() => { setActionError(''); setCancelConfirmId(b.id); }}>
                              Cancel
                            </Button>
                          ) : (
                            <span className="text-xs text-[#7f8ca7]">{b.status === 'CANCELLED' ? 'Cancelled' : 'Not available'}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {cancelConfirmId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setCancelConfirmId(null)}>
            <div className="w-full max-w-md rounded-[24px] border border-white/10 bg-[#11182a] p-8 shadow-[0_24px_60px_rgba(0,0,0,0.4)]" onClick={(e) => e.stopPropagation()}>
              <h3 className="mb-4 font-display text-lg font-bold text-white">Cancel booking?</h3>
              <p className="mb-6 text-sm leading-7 text-[#a6b2ca]">This will release your seats back to the event. This action cannot be undone.</p>
              {actionError && <p className="mb-4 text-sm text-rose-300">{actionError}</p>}
              <div className="flex gap-3">
                <Button variant="ghost" size="md" onClick={() => setCancelConfirmId(null)} className="flex-1">Keep booking</Button>
                <Button variant="outline" size="md" disabled={cancelMutation.isPending} onClick={() => cancelMutation.mutate(cancelConfirmId!)} className="flex-1 border-rose-500/30 text-rose-400 hover:border-rose-500 hover:text-rose-300">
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
