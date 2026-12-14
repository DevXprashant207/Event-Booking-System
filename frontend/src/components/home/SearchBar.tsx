/** Hero search form that pushes filters into the events page query string. */
import { Calendar, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Container } from '@/components/ui/Container';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';

export function SearchBar() {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('');

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params: Record<string, string> = {};
    if (location.trim()) params.venue = location.trim();
    if (date) params.dateFrom = date;
    if (category) params.category = category;
    const qs = new URLSearchParams(params).toString();
    navigate(`/events${qs ? `?${qs}` : ''}`);
  }

  const categoryOptions = [
    { value: '', label: 'All categories' },
    { value: 'music', label: 'Music' },
    { value: 'sports', label: 'Sports' },
    { value: 'comedy', label: 'Comedy' },
    { value: 'tech', label: 'Tech' },
    { value: 'theatre', label: 'Theatre' },
    { value: 'festivals', label: 'Festivals' },
  ];

  return (
    <div className="relative z-20 -mt-12">
      <Container>
        <form
          onSubmit={onSubmit}
          className="rounded-[20px] border border-white/10 bg-[#121a2d]/85 p-2 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-2xl grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-0 items-stretch"
        >
          <div className="flex min-h-[72px] flex-col justify-center px-6 py-4 md:border-r md:border-white/[0.08]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6] flex items-center gap-2">
              <MapPin size={14} strokeWidth={1.75} className="text-[#8b5cf6]" />
              Location
            </label>
            <Input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or venue"
              className="mt-2 bg-transparent pl-4"
            />
          </div>

          <div className="flex min-h-[72px] flex-col justify-center px-6 py-4 md:border-r md:border-white/[0.08]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6] flex items-center gap-2">
              <Calendar size={14} strokeWidth={1.75} className="text-[#8b5cf6]" />
              Date
            </label>
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="mt-2 bg-transparent pl-4 [color-scheme:dark]"
            />
          </div>

          <div className="flex min-h-[72px] flex-col justify-center px-6 py-4 md:border-r md:border-white/[0.08]">
            <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6] flex items-center gap-2">
              <SlidersHorizontal size={14} strokeWidth={1.75} className="text-[#8b5cf6]" />
              Category
            </label>
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={categoryOptions}
              className="mt-2 bg-transparent pl-4 [color-scheme:dark]"
            />
          </div>

          <div className="flex min-h-[72px] items-center justify-center px-4">
            <Button type="submit" variant="primary" size="md" className="w-full md:w-auto md:min-w-[160px]">
              <Search size={20} strokeWidth={1.75} />
              Search
            </Button>
          </div>
        </form>
      </Container>
    </div>
  );
}
