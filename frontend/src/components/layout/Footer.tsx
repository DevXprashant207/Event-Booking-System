import { Link } from 'react-router-dom';
import { Ticket, Globe, Mail, ArrowUpRight } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#060a13]">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-2.5 text-white">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white shadow-[0_8px_24px_rgba(99,102,241,0.28)]">
              <Ticket size={17} />
            </span>
            <span className="font-display text-[1.2rem] font-bold tracking-[-0.02em]">Eventix</span>
          </div>
          <p className="mt-5 max-w-sm text-sm leading-7 text-[#9aa4bf]">
            Premium event ticketing for people who love live moments. Discover, book, and show up ready.
          </p>
          <div className="mt-6 flex items-center gap-3">
            {[
              { Icon: Globe, label: 'Website', href: '#' },
              { Icon: Mail, label: 'Email', href: 'mailto:hello@eventix.app' },
              { Icon: ArrowUpRight, label: 'Explore', href: '/events' },
            ].map(({ Icon, label, href }) => (
              <a key={label} href={href} aria-label={label} className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#aab4c9] transition hover:bg-white/[0.08] hover:text-white">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <p className="text-sm font-semibold text-white">Platform</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[#9aa4bf]">
            <Link to="/events" className="transition hover:text-white">Explore Events</Link>
            <Link to="/events?view=categories" className="transition hover:text-white">Categories</Link>
            <Link to="/register" className="transition hover:text-white">Create account</Link>
          </div>
        </div>

        <div className="lg:col-span-2">
          <p className="text-sm font-semibold text-white">Account</p>
          <div className="mt-4 flex flex-col gap-3 text-sm text-[#9aa4bf]">
            <Link to="/login" className="transition hover:text-white">Log in</Link>
            <Link to="/bookings" className="transition hover:text-white">My bookings</Link>
            <Link to="/admin" className="transition hover:text-white">Admin</Link>
          </div>
        </div>

        <div className="lg:col-span-4">
          <p className="text-sm font-semibold text-white">Stay in the loop</p>
          <p className="mt-4 text-sm leading-7 text-[#9aa4bf]">Get drops on the best events before they sell out.</p>
          <form className="mt-4 flex gap-2" onSubmit={(e) => e.preventDefault()}>
            <label className="sr-only" htmlFor="footer-email">Email address</label>
            <input id="footer-email" type="email" placeholder="you@example.com" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-[#6f7c97] outline-none focus:border-[#6366f1]/60 focus:ring-2 focus:ring-[#6366f1]/20" />
            <button type="submit" className="rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-4 py-3 text-sm font-semibold text-white transition hover:brightness-110">Join</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-5 py-6 text-xs text-[#7f8ca7] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 Eventix. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#" className="transition hover:text-white">Privacy</a>
            <a href="#" className="transition hover:text-white">Terms</a>
            <a href="#" className="transition hover:text-white">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
