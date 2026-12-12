import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, Ticket, X, LogOut, CalendarDays, Shield, ChevronDown } from 'lucide-react';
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
        `relative px-1 py-2 text-sm font-medium transition-colors duration-200 ${
          isActive ? 'text-white' : 'text-[#a8b3cc] hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <span>{label}</span>
          <span
            className={`absolute -bottom-0.5 left-0 right-0 h-px bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] transition-opacity duration-300 ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      )}
    </NavLink>
  );
}

function getInitials(name?: string, email?: string) {
  const source = (name || '').trim() || (email || '').trim();
  if (!source) return 'U';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function Navbar() {
  const [open, setOpen] = useState(false); // mobile nav drawer
  const [profileOpen, setProfileOpen] = useState(false); // desktop profile dropdown
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 16);
  const profileRef = useRef<HTMLDivElement | null>(null);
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

  // Close menus on route change. Defer state update to avoid sync set-state-in-effect lint issues.
  const locationKeyRef = useRef(location.key);
  useEffect(() => {
    if (locationKeyRef.current === location.key) return;
    locationKeyRef.current = location.key;
    const t = window.setTimeout(() => {
      setOpen(false);
      setProfileOpen(false);
    }, 0);
    return () => window.clearTimeout(t);
  }, [location.key]);

  // Desktop profile dropdown UX: close on outside click or Escape.
  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!profileRef.current?.contains(e.target as Node)) setProfileOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProfileOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [profileOpen]);

  const handleLogout = async () => {
    setProfileOpen(false);
    setOpen(false);
    await logout();
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'border-b border-white/[0.08] bg-[#070b14]/80 backdrop-blur-2xl'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <Container className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center gap-8">
          <Link to="/" className="inline-flex w-fit items-center gap-2.5 text-white" onClick={() => setOpen(false)}>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-white shadow-[0_8px_24px_rgba(99,102,241,0.35)]">
              <Ticket size={17} strokeWidth={1.75} />
            </span>
            <span className="font-['Plus_Jakarta_Sans'] text-[1.2rem] font-bold tracking-[-0.02em]">Eventix</span>
          </Link>

          <nav className="hidden items-center justify-center gap-8 md:flex" aria-label="Primary">
            {links.map((l) => (
              <NavItem key={l.label} to={l.to} label={l.label} end={l.end} />
            ))}
          </nav>

          <div className="hidden items-center justify-end gap-3 md:flex">
            <Link
              to="/events"
              aria-label="Search events"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#a8b3cc] transition hover:bg-white/[0.06] hover:text-white"
            >
              <Search size={20} strokeWidth={1.75} />
            </Link>

            {isLoading ? (
              <div className="h-10 w-10 animate-pulse rounded-full bg-white/[0.06]" aria-hidden="true" />
            ) : isAuthenticated && user ? (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  aria-label="Open profile menu"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1 pr-2.5 text-white transition hover:bg-white/[0.08]"
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-[11px] font-bold tracking-wide text-white shadow-[0_6px_18px_rgba(99,102,241,0.35)]">
                    {getInitials(user.name, user.email)}
                  </span>
                  <ChevronDown size={14} className={`text-[#a8b3cc] transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Profile menu"
                    className="absolute right-0 top-[calc(100%+10px)] w-[280px] rounded-2xl border border-white/10 bg-[#0f1728]/95 p-2 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
                  >
                    <div className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-xs font-bold text-white">
                          {getInitials(user.name, user.email)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                          <p className="truncate text-xs text-[#9aa4bf]">{user.email}</p>
                        </div>
                      </div>
                      <div className="mt-3 inline-flex rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c7d2fe]">
                        {user.role === 'ADMIN' ? 'Admin account' : 'Member'}
                      </div>
                    </div>

                    <div className="my-1 h-px bg-white/[0.08]" />

                    <Link
                      to="/bookings"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#dbe3f5] transition hover:bg-white/[0.05] hover:text-white"
                    >
                      <CalendarDays size={16} className="text-[#a5b4fc]" />
                      My bookings
                    </Link>

                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#dbe3f5] transition hover:bg-white/[0.05] hover:text-white"
                      >
                        <Shield size={16} className="text-[#a5b4fc]" />
                        Admin dashboard
                      </Link>
                    )}

                    <div className="my-1 h-px bg-white/[0.08]" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#f1c2c2] transition hover:bg-rose-500/[0.08] hover:text-rose-200"
                    >
                      <LogOut size={16} />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <LinkButton to="/login" variant="ghost" size="md">Log in</LinkButton>
                <LinkButton to="/register" variant="primary" size="md">Get Started</LinkButton>
              </>
            )}
          </div>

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

          <div className="mt-6 border-t border-white/[0.08] pt-6">
            {isLoading ? (
              <div className="h-12 animate-pulse rounded-xl bg-white/[0.05]" />
            ) : isAuthenticated && user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#6366f1] to-[#8b5cf6] text-xs font-bold text-white">
                    {getInitials(user.name, user.email)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{user.name}</p>
                    <p className="truncate text-xs text-[#9aa4bf]">{user.email}</p>
                  </div>
                </div>
                <LinkButton to="/bookings" variant="ghost" size="md" onClick={() => setOpen(false)} className="w-full">
                  My Bookings
                </LinkButton>
                {user.role === 'ADMIN' && (
                  <LinkButton to="/admin" variant="ghost" size="md" onClick={() => setOpen(false)} className="w-full">
                    Admin
                  </LinkButton>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-6 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/[0.1]"
                >
                  <LogOut size={16} strokeWidth={1.75} className="mr-2" />
                  Log out
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <LinkButton to="/login" variant="ghost" size="md" onClick={() => setOpen(false)}>
                  Log in
                </LinkButton>
                <LinkButton to="/register" variant="primary" size="md" onClick={() => setOpen(false)}>
                  Get Started
                </LinkButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
