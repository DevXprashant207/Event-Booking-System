/** Static 'how it works' steps section on the landing page. */
import { Search, Ticket, CalendarCheck } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { IconWrapper } from '@/components/ui/IconWrapper';

const steps = [
  { icon: Search, title: 'Discover', desc: 'Browse curated events with clear details, pricing, and real-time seat availability.' },
  { icon: Ticket, title: 'Book securely', desc: 'Choose your seats and confirm in seconds with a smooth, reliable checkout flow.' },
  { icon: CalendarCheck, title: 'Show up ready', desc: 'Manage your tickets in one place and step into the moment with confidence.' },
];

export function HowItWorks() {
  return (
    <Section id="how-it-works" className="scroll-mt-20 bg-[#0b1120]">
      <SectionHeading
        align="center"
        eyebrow="How it works"
        title="Simple from search to seat"
        description="A booking experience designed to feel effortless at every step."
      />

      <div className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="pointer-events-none absolute left-[16%] right-[16%] top-20 hidden h-px bg-gradient-to-r from-transparent via-white/15 to-transparent md:block" />
        {steps.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={s.title} className="relative rounded-[20px] border border-white/10 bg-[#121a2d]/70 p-8 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/[0.14] hover:bg-[#151e34]">
              <div className="flex items-center justify-between">
                <IconWrapper size="md" variant="default">
                  <Icon size={20} strokeWidth={1.75} />
                </IconWrapper>
                <span className="font-['Plus_Jakarta_Sans'] text-sm font-semibold tracking-[0.12em] text-[#55607a]">0{i + 1}</span>
              </div>
              <h3 className="mt-8 font-['Plus_Jakarta_Sans'] text-[1.25rem] font-semibold text-white">{s.title}</h3>
              <p className="mt-3 text-sm leading-[1.75] text-[#9aa4bf]">{s.desc}</p>
            </div>
          );
        })}
      </div>
    </Section>
  );
}