import { ShieldCheck, Zap, TicketCheck, Sparkles } from 'lucide-react';

const items = [
  {
    icon: ShieldCheck,
    title: 'Secure booking',
    desc: 'Protected sign-in and trusted flows so every checkout feels safe and simple.',
  },
  {
    icon: Zap,
    title: 'Real-time availability',
    desc: 'Live seat counts and pricing powered by the backend—no surprises at checkout.',
  },
  {
    icon: TicketCheck,
    title: 'Easy ticket management',
    desc: 'Track bookings, view details, and manage cancellations from one clean place.',
  },
  {
    icon: Sparkles,
    title: 'A seamless experience',
    desc: 'From discovery to entry, every step is designed to feel fast and effortless.',
  },
];

export function TrustSection() {
  return (
    <section className="bg-[#070b14] py-24 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8b93ff]">Why Eventix</p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
              Built for people who love going out
            </h2>
            <p className="mt-5 text-base leading-7 text-[#9aa4bf]">
              We’ve obsessed over the details so you don’t have to. Eventix brings trust, clarity, and a little delight to every booking.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {items.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-white/[0.08] bg-[#101726] p-6 transition duration-300 hover:border-white/[0.14] hover:bg-[#131c2f]">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1]/20 to-[#8b5cf6]/15 text-[#a5b4fc] ring-1 ring-white/10">
                  <Icon size={20} />
                </div>
                <h3 className="mt-5 font-display text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#9aa4bf]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
