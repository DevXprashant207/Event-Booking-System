import { Search, Ticket, CalendarCheck } from 'lucide-react';

const steps = [
  {
    icon: Search,
    title: 'Discover',
    desc: 'Browse curated events with clear details, pricing, and real-time seat availability.',
  },
  {
    icon: Ticket,
    title: 'Book securely',
    desc: 'Choose your seats and confirm in seconds with a smooth, reliable checkout flow.',
  },
  {
    icon: CalendarCheck,
    title: 'Show up ready',
    desc: 'Manage your tickets in one place and step into the moment with confidence.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-[#0b1120] py-24 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8b93ff]">How it works</p>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
            Simple from search to seat
          </h2>
          <p className="mt-4 text-base leading-7 text-[#9aa4bf]">
            A booking experience designed to feel effortless at every step.
          </p>
        </div>

        <div className="relative mt-16 grid gap-6 md:grid-cols-3">
          <div className="pointer-events-none absolute left-[16%] right-[16%] top-10 hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent md:block" />
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="relative rounded-2xl border border-white/[0.08] bg-[#121a2d]/70 p-7 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-white/[0.14] hover:bg-[#151e34]">
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1]/20 to-[#8b5cf6]/20 text-[#a5b4fc] ring-1 ring-white/10">
                    <Icon size={22} />
                  </div>
                  <span className="font-display text-sm font-semibold tracking-[0.12em] text-[#55607a]">0{i + 1}</span>
                </div>
                <h3 className="mt-7 font-display text-xl font-semibold text-white">{s.title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#9aa4bf]">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
