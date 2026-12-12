/** Site footer with brand, navigation, and social links. */
import { Link } from 'react-router-dom';
import { Ticket, Globe, Mail, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/ui/Container';

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#060a13]">
      <Container className="py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-4 lg:gap-8">
          {/* Column 1: Brand */}
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white shadow-[0_8px_24px_rgba(99,102,241,0.28)]">
                <Ticket size={20} strokeWidth={1.75} />
              </span>
              <span className="font-['Plus_Jakarta_Sans'] text-[1.2rem] font-bold tracking-[-0.02em]">Eventix</span>
            </div>
            <p className="mt-6 max-w-sm text-sm leading-[1.75] text-[#9aa4bf]">
              Premium event ticketing for people who love live moments. Discover, book, and show up ready.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {[
                { Icon: Globe, label: 'Website', href: '#' },
                { Icon: Mail, label: 'Email', href: 'mailto:hello@eventix.app' },
                { Icon: ArrowUpRight, label: 'Explore', href: '/events' },
              ].map(({ Icon, label, href }) => (
                <a key={label} href={href} aria-label={label} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-[#aab4c9] transition hover:bg-white/[0.08] hover:text-white">
                  <Icon size={20} strokeWidth={1.75} />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Platform */}
          <div>
            <p className="text-[11px] font-semibold text-white uppercase tracking-[0.14em]">Platform</p>
            <div className="mt-6 flex flex-col gap-3 text-sm text-[#9aa4bf]">
              <Link to="/events" className="transition hover:text-white">Explore Events</Link>
              <Link to="/events?view=categories" className="transition hover:text-white">Categories</Link>
              <Link to="/register" className="transition hover:text-white">Create account</Link>
            </div>
          </div>

          {/* Column 3: Account */}
          <div>
            <p className="text-[11px] font-semibold text-white uppercase tracking-[0.14em]">Account</p>
            <div className="mt-6 flex flex-col gap-3 text-sm text-[#9aa4bf]">
              <Link to="/login" className="transition hover:text-white">Log in</Link>
              <Link to="/bookings" className="transition hover:text-white">My bookings</Link>
              <Link to="/admin" className="transition hover:text-white">Admin</Link>
            </div>
          </div>

          {/* Column 4: Newsletter */}
          <div>
            <p className="text-[11px] font-semibold text-white uppercase tracking-[0.14em]">Stay in the loop</p>
            <p className="mt-4 text-sm leading-[1.75] text-[#9aa4bf]">Get drops on the best events before they sell out.</p>
            <form className="mt-6 flex flex-col sm:flex-row gap-3" onSubmit={(e) => e.preventDefault()}>
              <label className="sr-only" htmlFor="footer-email">Email address</label>
              <input
                id="footer-email"
                type="email"
                placeholder="you@example.com"
                className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white placeholder:text-[#6f7c97] outline-none focus:border-[#6366f1]/60 focus:ring-2 focus:ring-[#6366f1]/20"
              />
              <button type="submit" className="group relative inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-6 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(99,102,241,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(99,102,241,0.45)]">
                Join
              </button>
            </form>
          </div>
        </div>
      </Container>

      <div className="border-t border-white/[0.06]">
        <Container className="flex flex-col gap-4 py-6 text-[13px] text-[#7f8ca7] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Eventix. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="transition hover:text-white">Privacy</a>
            <a href="#" className="transition hover:text-white">Terms</a>
            <a href="#" className="transition hover:text-white">Contact</a>
          </div>
        </Container>
      </div>
    </footer>
  );
}