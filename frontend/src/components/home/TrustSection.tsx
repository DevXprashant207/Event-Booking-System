/** Trust/value proposition cards on the landing page. */
import { ShieldCheck, Zap, TicketCheck, Sparkles } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { IconWrapper } from '@/components/ui/IconWrapper';

const items = [
  { icon: ShieldCheck, title: 'Secure booking', desc: 'Protected sign-in and trusted flows so every checkout feels safe and simple.' },
  { icon: Zap, title: 'Real-time availability', desc: 'Live seat counts and pricing powered by the backend—no surprises at checkout.' },
  { icon: TicketCheck, title: 'Easy ticket management', desc: 'Track bookings, view details, and manage cancellations from one clean place.' },
  { icon: Sparkles, title: 'A seamless experience', desc: 'From discovery to entry, every step is designed to feel fast and effortless.' },
];

export function TrustSection() {
  return (
    <Section className="bg-[#070b14]">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-4 mb-12 lg:mb-0">
          <SectionHeading
            eyebrow="Why Eventix"
            title="Built for people who love going out"
            description="We’ve obsessed over the details so you don’t have to. Eventix brings trust, clarity, and a little delight to every booking."
          />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8">
          {items.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-[20px] border border-white/10 bg-[#101726] p-6 transition-all duration-300 hover:border-white/[0.14] hover:bg-[#131c2f]">
              <IconWrapper size="md" variant="default">
                <Icon size={20} strokeWidth={1.75} />
              </IconWrapper>
              <h3 className="mt-6 font-['Plus_Jakarta_Sans'] text-lg font-semibold text-white">{title}</h3>
              <p className="mt-3 text-sm leading-[1.75] text-[#9aa4bf]">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}