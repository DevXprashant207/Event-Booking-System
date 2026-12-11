import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { IMAGES } from '@/assets/images';

export function FinalCta() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-28">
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
      <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-6 lg:px-8">
        <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#a5b4fc]">Your next experience awaits</p>
        <h2 className="mt-5 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
          Make your next night out
          <span className="block text-[#c7d2e8]">effortless.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#9aa4bf]">
          From discovery to your seat, Eventix keeps every step simple, secure, and beautifully clear.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/events"
            className="group relative inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-7 py-4 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(99,102,241,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(99,102,241,0.45)]"
          >
            <span className="absolute inset-x-0 top-0 h-px rounded-t-xl bg-white/35" />
            Explore Events
            <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center rounded-xl border border-white/12 bg-white/[0.03] px-7 py-4 text-sm font-semibold text-white backdrop-blur transition-all duration-200 hover:bg-white/[0.07]"
          >
            Create your account
          </Link>
        </div>
      </div>
    </section>
  );
}
