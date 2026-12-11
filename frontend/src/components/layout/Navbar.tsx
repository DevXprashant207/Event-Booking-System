import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, Ticket, X } from 'lucide-react';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/events', label: 'Explore Events' },
  { to: '/events?view=categories', label: 'Categories' },
  { to: '/events?view=pricing', label: 'Pricing' },
];

function NavItem({ to, label, end, onClick }: { to: string; label: string; end?: boolean; onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) =>
        `group relative py-2 text-sm font-medium transition-colors duration-200 ${isActive ? 'text-white' : 'text-[#a8b3cc] hover:text-white'}`
      }
    >
      {({ isActive }) => (
        <>
          <span>{label}</span>
          <span
            className={`absolute -bottom-0.5 left-0 h-px bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] transition-all duration-300 ${
              isActive ? 'w-full opacity-100' : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-60'
            }`}
          />
        </>
      )}
    </NavLink>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 16);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const [prevLoc, setPrevLoc] = useState(location.key);
  if (prevLoc !== location.key) {
    setPrevLoc(location.key);
    if (open) setOpen(false);
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#070b14]/72 backdrop-blur-2xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link to="/" className="relative z-10 flex items-center gap-2.5 text-white" onClick={() => setOpen(false)}>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white shadow-[0_8px_24px_rgba(99,102,241,0.35)]">
              <Ticket size={17} strokeWidth={2.2} />
            </span>
            <span className="font-display text-[1.2rem] font-bold tracking-[-0.02em]">Eventix</span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
            {links.map((l) => (
              <NavItem key={l.label} to={l.to} label={l.label} end={l.end} />
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              aria-label="Search events"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#a8b3cc] transition hover:bg-white/[0.06] hover:text-white"
            >
              <Search size={18} />
            </button>
            <Link
              to="/login"
              className="px-3 py-2 text-sm font-medium text-[#c7d2e8] transition-colors hover:text-white"
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="group relative inline-flex items-center rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(99,102,241,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(99,102,241,0.4)]"
            >
              <span className="absolute inset-x-0 top-0 h-px rounded-t-xl bg-white/30" />
              Get Started
            </Link>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 backdrop-blur md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-40 md:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
        <div
          className={`absolute inset-0 bg-[#05070d]/60 backdrop-blur-sm transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute right-0 top-0 flex h-full w-[min(86vw,340px)] flex-col border-l border-white/[0.08] bg-[#0c1220]/95 px-5 pb-8 pt-24 shadow-2xl backdrop-blur-2xl transition-transform duration-300 ${open ? 'translate-x-0' : 'translate-x-full'}`}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {links.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                end={l.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-3 text-sm font-medium transition ${isActive ? 'bg-white/[0.06] text-white' : 'text-[#b7c3da] hover:bg-white/[0.04] hover:text-white'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 border-t border-white/[0.08] pt-6">
            <Link to="/login" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-sm font-medium text-[#c7d2e8] hover:bg-white/[0.04] hover:text-white">Log in</Link>
            <Link to="/register" onClick={() => setOpen(false)} className="mt-3 flex items-center justify-center rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(99,102,241,0.3)]">Get Started</Link>
          </div>
        </div>
      </div>
    </>
  );
}
