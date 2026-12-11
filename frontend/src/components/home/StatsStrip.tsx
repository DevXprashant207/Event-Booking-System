const stats = [
  { value: '10K+', label: 'Events hosted' },
  { value: '2M+', label: 'Tickets sold' },
  { value: '150+', label: 'Cities worldwide' },
  { value: '4.9★', label: 'Average rating', accent: true },
];

export function StatsStrip() {
  return (
    <section className="border-y border-white/[0.06] bg-[#0b1120]">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-8 px-5 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
        {stats.map((s) => (
          <div key={s.label} className="text-center md:text-left">
            <p className={`font-display text-2xl font-bold tracking-tight sm:text-3xl ${s.accent ? 'text-[#f5c26b]' : 'text-white'}`}>
              {s.value}
            </p>
            <p className="mt-1.5 text-sm text-[#8f9bb6]">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
