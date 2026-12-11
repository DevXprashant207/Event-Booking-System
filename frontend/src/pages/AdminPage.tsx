import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Calendar, Users, Ticket, Plus, Trash2, Edit3, X } from 'lucide-react';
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

const statIcons = { Calendar, Users, Ticket };

const stats = [
  { label: 'Total events', value: '0', icon: 'Calendar' },
  { label: 'Total bookings', value: '0', icon: 'Ticket' },
  { label: 'Total users', value: '0', icon: 'Users' },
  { label: 'Revenue', value: '₹0', icon: 'Ticket' },
];

export function AdminPage() {
  const queryClient = useQueryClient();
  const [openModal, setOpenModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');

  const { data: events, isLoading, isError } = useQuery({
    queryKey: ['admin', 'events'],
    queryFn: listUpcomingEvents,
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateEventInput) => createEvent(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['events', 'featured'] });
      setOpenModal(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<CreateEventInput> }) =>
      updateEvent(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['events', 'featured'] });
      setOpenModal(false);
      setEditingId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['events', 'featured'] });
    },
  });

  const addSeatsMutation = useMutation({
    mutationFn: ({ id, seats }: { id: string; seats: number }) => addSeats(id, { seats }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'events'] });
      queryClient.invalidateQueries({ queryKey: ['events', 'featured'] });
    },
  });

  const eventList = events ?? [];

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this event? This cannot be undone.')) {
      deleteMutation.mutate(id);
    }
  };

  const handleAddSeats = (id: string, seats: number) => {
    if (!window.confirm(`Add ${seats} seats to this event?`)) return;
    addSeatsMutation.mutate({ id, seats });
  };

  return (
    <div className="min-h-screen bg-[#070b14] px-6 sm:px-10 py-12">
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
          <div>
            <h2 className="font-['Plus_Jakarta_Sans'] text-xl font-bold text-white">Admin dashboard</h2>
            <p className="mt-1 text-sm text-[#9aa4bf]">Manage events, bookings, and users</p>
          </div>
          <Button variant="primary" size="md" onClick={() => setOpenModal(true)}>
            <Plus size={16} strokeWidth={1.75} className="mr-2" />
            Create event
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
          {stats.map((s, i) => {
            const Icon = statIcons[s.icon as keyof typeof statIcons];
            return (
              <div key={s.label} className="rounded-[20px] border border-white/10 bg-[#11182a] p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/[0.04]">
                    <Icon size={16} strokeWidth={1.75} className="text-[#a5b4fc]" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#7f8ca7]">{i + 1}</span>
                </div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7f8ca7]">{s.label}</p>
                <p className="mt-2 font-['Plus_Jakarta_Sans'] text-xl font-bold text-white">{s.value}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-[20px] border border-white/10 bg-[#11182a] shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">All events</h3>
            <LinkButton to="/" variant="ghost" size="sm">
              View site
            </LinkButton>
          </div>

          {isLoading ? (
            <div className="p-6">
              <div className="h-8 w-32 animate-pulse rounded bg-white/[0.05]" />
            </div>
          ) : isError ? (
            <div className="p-6 text-sm text-rose-400">Failed to load events</div>
          ) : (
            <table className="w-full">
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
                  <tr key={e.id} className="hover:bg-[#151e34] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.04]">
                          <Ticket size={16} strokeWidth={1.75} className="text-[#a5b4fc]" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{e.name}</p>
                          <p className="text-xs text-[#7f8ca7]">{e.eventCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-[#a6b2ca]">{e.category}</td>
                    <td className="px-6 py-4 text-sm text-[#a6b2ca]">{formatDateTime(e.eventDateTime)}</td>
                    <td className="px-6 py-4 text-sm text-[#a6b2ca]">{formatPrice(e.ticketPrice)}</td>
                    <td className="px-6 py-4 text-sm text-[#a6b2ca]">{e.availableSeats} / {e.totalSeats}</td>
                    <td className="px-6 py-4 text-center">
                      <Badge variant="success" size="sm">Active</Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingId(e.id);
                          setModalMode('edit');
                          setOpenModal(true);
                        }}
                      >
                        <Edit3 size={14} strokeWidth={1.75} className="mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddSeats(e.id, 10)}
                        className="ml-2"
                      >
                        <Plus size={14} strokeWidth={1.75} className="mr-1" />
                        Seats
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(e.id)}
                        className="ml-2 text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 size={14} strokeWidth={1.75} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Create/Edit Event Modal */}
        {openModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setOpenModal(false)}>
            <div className="bg-[#11182a] rounded-[24px] border border-white/10 p-8 w-full max-w-lg shadow-[0_24px_60px_rgba(0,0,0,0.4)]" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-['Plus_Jakarta_Sans'] text-lg font-bold text-white">
                  {modalMode === 'create' ? 'Create event' : 'Edit event'}
                </h3>
                <button onClick={() => setOpenModal(false)} className="rounded-full bg-white/[0.05] p-2 hover:bg-white/[0.1] transition">
                  <X size={20} strokeWidth={1.75} />
                </button>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.target as HTMLFormElement);
                const input: CreateEventInput = {
                  eventCode: formData.get('eventCode') as string,
                  name: formData.get('name') as string,
                  venue: formData.get('venue') as string,
                  category: formData.get('category') as string,
                  eventDateTime: formData.get('eventDateTime') as string,
                  ticketPrice: parseFloat(formData.get('ticketPrice') as string),
                  availableSeats: parseInt(formData.get('availableSeats') as string, 10),
                };

                if (modalMode === 'create') {
                  createMutation.mutate(input);
                } else if (editingId) {
                  updateMutation.mutate({ id: editingId, input });
                }
              }} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Event code</label>
                    <input
                      name="eventCode"
                      defaultValue={editingId ? eventList.find((e) => e.id === editingId)?.eventCode : ''}
                      required
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Event name</label>
                    <input
                      name="name"
                      defaultValue={editingId ? eventList.find((e) => e.id === editingId)?.name : ''}
                      required
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Venue</label>
                    <input
                      name="venue"
                      defaultValue={editingId ? eventList.find((e) => e.id === editingId)?.venue : ''}
                      required
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Category</label>
                    <input
                      name="category"
                      defaultValue={editingId ? eventList.find((e) => e.id === editingId)?.category : 'music'}
                      required
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Date & time</label>
                    <input
                      name="eventDateTime"
                      type="datetime-local"
                      defaultValue={editingId ? eventList.find((e) => e.id === editingId)?.eventDateTime.slice(0, 16) : ''}
                      required
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Ticket price</label>
                    <input
                      name="ticketPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={editingId ? eventList.find((e) => e.id === editingId)?.ticketPrice : ''}
                      required
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f8ca7]">Available seats</label>
                    <input
                      name="availableSeats"
                      type="number"
                      min="0"
                      defaultValue={editingId ? eventList.find((e) => e.id === editingId)?.availableSeats : ''}
                      required
                      className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none focus:border-[#6366f1]/60"
                    />
                  </div>
                </div>

                <div className="mt-8 flex gap-3">
                  <Button type="button" variant="ghost" size="md" onClick={() => setOpenModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" size="md" disabled={createMutation.isPending || updateMutation.isPending}>
                    {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save event'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}