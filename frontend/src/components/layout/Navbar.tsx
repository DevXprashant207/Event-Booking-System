import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, Ticket, X, User, LogOut } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';
import { useAuth } from '@/hooks/useAuth';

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
        `relative px-3 py-2 text-sm font-medium transition-colors duration-200 ${
          isActive ? 'text-white' : 'text-[#a8b3cc] hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span>{label}</span>
          <span
            className={`absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] transition-all duration-300 ${
              isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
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
  const { user, logout, isAuthenticated, isLoading } = useAuth();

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

  if (isLoading) return null;

  const authActions = isAuthenticated ? (
    <>
      <button
        type="button"
        onClick={logout}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#a8b3cc] transition hover:bg-white/[0.06] hover:text-white"
        aria-label="Account menu"
      >
        <User size={20} strokeWidth={1.75} />
      </button>
      <LinkButton to="/bookings" variant="ghost" size="md">
        My Bookings
      </LinkButton>
      {user?.role === 'ADMIN' && (
        <LinkButton to="/admin" variant="ghost" size="md">
          Admin
        </LinkButton>
      )}
      <button
        type="button"
        onClick={logout}
        className="inline-flex h-11 items-center rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-semibold text-[#e6ebf5] backdrop-blur transition-all duration-200 hover:bg-white/[0.07]"
      >
        <LogOut size={16} strokeWidth={1.75} className="mr-2" />
        Log out
      </button>
    </>
  ) : (
    <>
      <button
        type="button"
        aria-label="Search events"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#a8b3cc] transition hover:bg-white/[0.06] hover:text-white"
      >
        <Search size={20} strokeWidth={1.75} />
      </button>
      <LinkButton to="/login" variant="ghost" size="md">
        Log in
      </LinkButton>
      <LinkButton to="/register" variant="primary" size="md">
        Get Started
      </LinkButton>
    </>
  );

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#070b14]/80 backdrop-blur-2xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <Container className="h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-8">
          <Link to="/" className="inline-flex w-fit items-center gap-2.5 text-white" onClick={() => setOpen(false)}>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white shadow-[0_8px_24px_rgba(99,102,241,0.35)]">
              <Ticket size={17} strokeWidth={1.75} />
            </span>
            <span className="font-['Plus_Jakarta_Sans'] text-[1.2rem] font-bold tracking-[-0.02em]">Eventix</span>
          </Link>

          <nav className="hidden justify-center items-center gap-8 md:flex" aria-label="Primary">
            {links.map((l) => (
              <NavItem key={l.label} to={l.to} label={l.label} end={l.end} />
            ))}
          </nav>

          <div className="hidden justify-end items-center gap-3 md:flex">{authActions}</div>

          <div className="flex justify-end md:hidden">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 backdrop-blur"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>
        </Container>
      </header>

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
          <div className="mt-6 border-t border-white/[0.08] pt-6 flex flex-col gap-3">
            {isAuthenticated ? (
              <>
                <LinkButton to="/bookings" variant="ghost" size="md" onClick={() => setOpen(false)}>
                  My Bookings
                </LinkButton>
                {user?.role === 'ADMIN' && (
                  <LinkButton to="/admin" variant="ghost" size="md" onClick={() => setOpen(false)}>
                    Admin
                  </LinkButton>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="w-full inline-flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-semibold text-[#e6ebf5] backdrop-blur transition-all duration-200 hover:bg-white/[0.07]"
                >
                  <LogOut size={16} strokeWidth={1.75} className="mr-2" />
                  Log out
                </button>
              </>
            ) : (
              <>
                <LinkButton to="/login" variant="ghost" size="md" onClick={() => setOpen(false)}>
                  Log in
                </LinkButton>
                <LinkButton to="/register" variant="primary" size="md" onClick={() => setOpen(false)}>
                  Get Started
                </LinkButton>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}