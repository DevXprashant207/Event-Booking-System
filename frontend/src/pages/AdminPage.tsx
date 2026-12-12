/** Admin event management page (create/update/delete events and add seats). */
import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Ticket, Plus, Trash2, Edit3, X, Users, IndianRupee } from 'lucide-react';
import {
  listUpcomingEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
  type CreateEventInput,
} from '@/api/events.api';
import { formatDateTime, formatPrice } from '@/utils/format';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';
import { getApiErrorMessage } from '@/lib/api';
import type { EventItem } from '@/types/api';

type ModalMode = 'create' | 'edit';

function toDateTimeLocal(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const mm = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mi = pad(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
}

export function AdminPage() {
  const queryClient = useQueryClient();
  const [openModal, setOpenModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>('create');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [seatEventId, setSeatEventId] = useState<string | null>(null);
  const [seatCount, setSeatCount] = useState('10');

  const { data: events, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: listUpcomingEvents,
  });

  const eventList = useMemo(() => events ?? [], [events]);
  const editingEvent = useMemo(() => eventList.find((e) => e.id === editingId) ?? null, [eventList, editingId]);

  const stats = useMemo(() => {
    const totalEvents = eventList.length;
    const totalSeats = eventList.reduce((sum, e) => sum + e.totalSeats, 0);
    const availableSeats = eventList.reduce((sum, e) => sum + e.availableSeats, 0);
    const bookedSeats = Math.max(0, totalSeats - availableSeats);
    return [
      { label: 'Upcoming events', value: String(totalEvents), icon: Calendar },
      { label: 'Booked seats', value: String(bookedSeats), icon: Ticket },
      { label: 'Total seats', value: String(totalSeats), icon: Users },
      { label: 'Avg. price', value: totalEvents ? formatPrice(eventList.reduce((s, e) => s + e.ticketPrice, 0) / totalEvents) : formatPrice(0), icon: IndianRupee },
    ];
  }, [eventList]);

  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] }),
      queryClient.invalidateQueries({ queryKey: ['events'] }),
      queryClient.invalidateQueries({ queryKey: ['event'] }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: (input: CreateEventInput) => createEvent(input),
    onSuccess: async () => {
      await invalidate();
      setOpenModal(false);
      setActionError('');
      setActionSuccess('Event created successfully.');
    },
    onError: (err) => setActionError(getApiErrorMessage(err)),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CreateEventInput> }) => updateEvent(id, input),
    onSuccess: async () => {
      await invalidate();
      setOpenModal(false);
      setEditingId(null);
      setActionError('');
      setActionSuccess('Event updated successfully.');
    },
    onError: (err) => setActionError(getApiErrorMessage(err)),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEvent(id),
    onSuccess: async () => {
      await invalidate();
      setActionError('');
      setActionSuccess('Event deleted successfully.');
    },
    onError: (err) => setActionError(getApiErrorMessage(err)),
  });

  const addSeatsMutation = useMutation({
    mutationFn: ({ id, seats }: { id: string; seats: number }) => addSeats(id, { seats }),
    onSuccess: async () => {
      await invalidate();
      setSeatEventId(null);
      setSeatCount('10');
      setActionError('');
      setActionSuccess('Seats added successfully.');
    },
    onError: (err) => setActionError(getApiErrorMessage(err)),
  });

  const openCreate = () => {
    setModalMode('create');
    setEditingId(null);
    setActionError('');
    setActionSuccess('');
    setOpenModal(true);
  };

  const openEdit = (event: EventItem) => {
    setModalMode('edit');
    setEditingId(event.id);
    setActionError('');
    setActionSuccess('');
    setOpenModal(true);
  };

  const handleDelete = (id: string) => {
    setActionError('');
    setActionSuccess('');
    if (window.confirm('Delete this event? This action cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');
    const formData = new FormData(e.currentTarget);
    const rawDate = String(formData.get('eventDateTime') || '');
    const isoDate = rawDate ? new Date(rawDate).toISOString() : '';
    const input: CreateEventInput = {
      eventCode: String(formData.get('eventCode') || '').trim(),
      name: String(formData.get('name') || '').trim(),
      venue: String(formData.get('venue') || '').trim(),
      category: String(formData.get('category') || '').trim(),
      eventDateTime: isoDate,
      ticketPrice: Number(formData.get('ticketPrice')),
      availableSeats: Number(formData.get('availableSeats')),
    };

    if (modalMode === 'create') {
      createMutation.mutate(input);
    } else if (editingId) {
      updateMutation.mutate({ id: editingId, input });
    }
  };

  return (
    <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12 pt-28">
      <Container>
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Admin dashboard</h2>
            <p className="mt-1 text-sm text-[#9aa4bf]">Manage events and seating. Bookings/users stats require backend analytics endpoints.</p>
          </div>
          <Button variant="primary" size="md" onClick={openCreate}>
            <Plus size={16} strokeWidth={1.75} className="mr-2" />
            Create event
          </Button>
        </div>

        {actionError && <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-500/[0.06] px-4 py-3 text-sm text-rose-300">{actionError}</div>}
        {actionSuccess && <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.08] px-4 py-3 text-sm text-emerald-200">{actionSuccess}</div>}

        <div className="mb-10 grid grid-cols-2 gap-6 md:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="rounded-[20px] border border-white/10 bg-[#11182a] p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.04]">
                  <Icon size={16} strokeWidth={1.75} className="text-[#a5b4fc]" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7f8ca7]">{s.label}</p>
                <p className="mt-2 font-display text-xl font-bold text-white">{s.value}</p>
              </div>
            );
          })}
        </div>

        <div className="overflow-hidden rounded-[20px] border border-white/10 bg-[#11182a] shadow-md">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <h3 className="text-sm font-semibold text-white">Upcoming events</h3>
            <LinkButton to="/" variant="ghost" size="sm">View site</LinkButton>
          </div>

          {isLoading ? (
            <div className="p-6"><div className="h-8 w-32 animate-pulse rounded bg-white/[0.05]" /></div>
          ) : isError ? (
            <div className="p-6">
              <p className="text-sm text-rose-300">{getApiErrorMessage(error)}</p>
              <button onClick={() => refetch()} className="mt-4 inline-flex h-10 items-center rounded-xl border border-white/10 bg-white/[0.03] px-4 text-sm font-semibold text-[#e6ebf5] hover:bg-white/[0.07]">Retry</button>
            </div>
          ) : eventList.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm text-[#9aa4bf]">No upcoming events yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-white/10 bg-[#0e1424]/50">
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Event</th>
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Category</th>
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Date</th>
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Price</th>
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Seats</th>
                    <th className="px-6 py-3 text-center text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Status</th>
                    <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-[#7f8ca7]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {eventList.map((e) => (
                    <tr key={e.id} className="transition-colors hover:bg-[#151e34]">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">
                            <Ticket size={16} strokeWidth={1.75} className="text-[#a5b4fc]" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">{e.name}</p>
                            <p className="text-xs text-[#7f8ca7]">{e.eventCode} · {e.venue}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-[#a6b2ca]">{e.category}</td>
                      <td className="px-6 py-4 text-sm text-[#a6b2ca]">{formatDateTime(e.eventDateTime)}</td>
                      <td className="px-6 py-4 text-sm text-[#a6b2ca]">{formatPrice(e.ticketPrice)}</td>
                      <td className="px-6 py-4 text-sm text-[#a6b2ca]">{e.availableSeats} / {e.totalSeats}</td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant={e.availableSeats > 0 ? 'success' : 'danger'} size="sm">{e.availableSeats > 0 ? 'Active' : 'Sold out'}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openEdit(e)}>
                            <Edit3 size={14} strokeWidth={1.75} className="mr-1" />Edit
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => { setSeatEventId(e.id); setSeatCount('10'); setActionError(''); setActionSuccess(''); }}>
                            <Plus size={14} strokeWidth={1.75} className="mr-1" />Seats
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleDelete(e.id)} className="text-rose-400 hover:text-rose-300" disabled={deleteMutation.isPending}>
                            <Trash2 size={14} strokeWidth={1.75} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {openModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setOpenModal(false)}>
            <div className="w-full max-w-2xl rounded-[24px] border border-white/10 bg-[#11182a] p-8 shadow-[0_24px_60px_rgba(0,0,0,0.4)]" onClick={(e) => e.stopPropagation()}>
              <div className="mb-6 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">{modalMode === 'create' ? 'Create event' : 'Edit event'}</h3>
                <button onClick={() => setOpenModal(false)} className="rounded-full bg-white/[0.05] p-2 transition hover:bg-white/[0.1]"><X size={20} strokeWidth={1.75} /></button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <label className="flex flex-col gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Event code</span>
                    <input name="eventCode" defaultValue={editingEvent?.eventCode ?? ''} required className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60" />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Event name</span>
                    <input name="name" defaultValue={editingEvent?.name ?? ''} required className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60" />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Venue</span>
                    <input name="venue" defaultValue={editingEvent?.venue ?? ''} required className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60" />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Category</span>
                    <input name="category" defaultValue={editingEvent?.category ?? 'music'} required className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60" />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Date & time</span>
                    <input name="eventDateTime" type="datetime-local" defaultValue={toDateTimeLocal(editingEvent?.eventDateTime)} required className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none [color-scheme:dark] focus:border-[#6366f1]/60" />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Ticket price (INR)</span>
                    <input name="ticketPrice" type="number" step="0.01" min="0" defaultValue={editingEvent?.ticketPrice ?? ''} required className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60" />
                  </label>
                  <label className="flex flex-col gap-2 md:col-span-2">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">{modalMode === 'create' ? 'Available seats' : 'Total/available seats (backend applies safety rules)'}</span>
                    <input name="availableSeats" type="number" min="0" defaultValue={editingEvent?.availableSeats ?? ''} required className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60" />
                  </label>
                </div>

                {actionError && <p className="text-sm text-rose-300">{actionError}</p>}

                <div className="mt-2 flex gap-3">
                  <Button type="button" variant="ghost" size="md" onClick={() => setOpenModal(false)}>Cancel</Button>
                  <Button type="submit" variant="primary" size="md" disabled={createMutation.isPending || updateMutation.isPending}>
                    {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save event'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {seatEventId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => setSeatEventId(null)}>
            <div className="w-full max-w-md rounded-[24px] border border-white/10 bg-[#11182a] p-8 shadow-[0_24px_60px_rgba(0,0,0,0.4)]" onClick={(e) => e.stopPropagation()}>
              <h3 className="font-display text-lg font-bold text-white">Add seats</h3>
              <p className="mt-2 text-sm text-[#9aa4bf]">Increase available seats for this event.</p>
              <div className="mt-5">
                <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Seats to add</label>
                <input type="number" min="1" value={seatCount} onChange={(e) => setSeatCount(e.target.value)} className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60" />
              </div>
              {actionError && <p className="mt-4 text-sm text-rose-300">{actionError}</p>}
              <div className="mt-6 flex gap-3">
                <Button variant="ghost" size="md" className="flex-1" onClick={() => setSeatEventId(null)}>Cancel</Button>
                <Button
                  variant="primary"
                  size="md"
                  className="flex-1"
                  disabled={addSeatsMutation.isPending}
                  onClick={() => {
                    const seats = Number(seatCount);
                    if (!Number.isInteger(seats) || seats < 1) {
                      setActionError('Please enter a valid seat count.');
                      return;
                    }
                    addSeatsMutation.mutate({ id: seatEventId, seats });
                  }}
                >
                  {addSeatsMutation.isPending ? 'Adding...' : 'Add seats'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
