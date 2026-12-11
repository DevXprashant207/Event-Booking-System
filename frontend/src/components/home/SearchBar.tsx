import { Calendar, MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export function SearchBar() {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('');

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set('location', location.trim());
    if (date) params.set('date', date);
    if (category) params.set('category', category);
    navigate(`/events${params.toString() ? `?${params.toString()}` : ''}`);
  }

  return (
    <div className="relative z-20 mx-auto -mt-10 max-w-[1120px] px-5 sm:px-6 lg:px-8">
      <form
        onSubmit={onSubmit}
        className="grid gap-3 rounded-2xl border border-white/10 bg-[#121a2d]/80 p-3 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:grid-cols-[1.1fr_0.9fr_0.9fr_auto] md:items-end md:gap-2 md:p-4"
      >
        <label className="block px-2 py-1">
          <span className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">
            <MapPin size={13} className="text-[#8b5cf6]" /> Location
          </span>
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City or venue"
            className="w-full bg-transparent text-sm text-white placeholder:text-[#6f7c97] outline-none"
          />
        </label>

        <label className="block border-t border-white/[0.06] px-2 py-3 md:border-l md:border-t-0 md:py-1">
          <span className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">
            <Calendar size={13} className="text-[#8b5cf6]" /> Date
          </span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-transparent text-sm text-white/90 outline-none [color-scheme:dark]"
          />
        </label>

        <label className="block border-t border-white/[0.06] px-2 py-3 md:border-l md:border-t-0 md:py-1">
          <span className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f9bb6]">
            <SlidersHorizontal size={13} className="text-[#8b5cf6]" /> Category
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-transparent text-sm text-white/90 outline-none [color-scheme:dark]"
          >
            <option value="" className="bg-[#121a2d]">All categories</option>
            <option value="music" className="bg-[#121a2d]">Music</option>
            <option value="sports" className="bg-[#121a2d]">Sports</option>
            <option value="comedy" className="bg-[#121a2d]">Comedy</option>
            <option value="tech" className="bg-[#121a2d]">Tech</option>
            <option value="theatre" className="bg-[#121a2d]">Theatre</option>
            <option value="festivals" className="bg-[#121a2d]">Festivals</option>
          </select>
        </label>

        <button
          type="submit"
          className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(99,102,241,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(99,102,241,0.38)]"
        >
          <Search size={16} />
          Search
        </button>
      </form>
    </div>
  );
}
