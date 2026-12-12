/** Closing CTA section encouraging users to browse events. */
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '@/assets/images';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-[#070b14]">
      <div className="absolute inset-0">
        <img
          src={IMAGES.hero.concertCrowd}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070b14] via-[#070b14]/85 to-[#070b14]/70" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(99,102,241,0.25),transparent_60%)]" />
      </div>
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#a5b4fc]">Your next experience awaits</p>
          <h2 className="mt-4 font-['Plus_Jakarta_Sans'] text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.02em] text-white">
            Make your next night out
            <span className="block text-[#c7d2e8]">effortless.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-[1.75] text-[#9aa4bf]">
            From discovery to your seat, Eventix keeps every step simple, secure, and beautifully clear.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <LinkButton to="/events" variant="primary" size="md">
              Explore Events
              <ArrowRight size={20} strokeWidth={1.75} className="transition-transform duration-200 group-hover:translate-x-1" />
            </LinkButton>
            <LinkButton to="/register" variant="secondary" size="md">
              Create your account
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}