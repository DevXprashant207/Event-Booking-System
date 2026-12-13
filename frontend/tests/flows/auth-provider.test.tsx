import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Outlet, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/hooks/useAuthProvider';
import { useAuth } from '@/hooks/useAuth';
import { renderWithClient } from '../utils/renderWithClient';

const mocks = vi.hoisted(() => ({
  getMe: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
}));

vi.mock('@/api/auth.api', () => ({
  getMe: mocks.getMe,
  login: mocks.login,
  register: mocks.register,
  logout: mocks.logout,
}));

const currentUser = { id: 'u1', name: 'Taylor Example', email: 'taylor@example.test', role: 'USER' as const, createdAt: '2026-01-01' };

function AuthControls() {
  const auth = useAuth();
  const location = useLocation();
  return <>
    <p data-testid="auth-state">{auth.isLoading ? 'loading' : auth.user?.role || 'signed-out'}</p>
    <p data-testid="auth-error">{auth.authError}</p>
    <p data-testid="location">{location.pathname}</p>
    <button onClick={() => void auth.login({ email: currentUser.email, password: 'test-password' }).catch(() => undefined)}>Log in</button>
    <button onClick={() => void auth.register({ name: currentUser.name, email: currentUser.email, password: 'test-password' }).catch(() => undefined)}>Register</button>
    <button onClick={() => void auth.logout()}>Log out</button>
    <button onClick={() => void auth.refreshUser().catch(() => undefined)}>Refresh</button>
  </>;
}

function AuthShell() {
  return <AuthProvider><AuthControls /><Outlet /></AuthProvider>;
}

function renderAuth(initialPath = '/') {
  return renderWithClient([{
    path: '/',
    element: <AuthShell />,
    children: [
      { index: true, element: <p>Home route</p> },
      { path: 'login', element: <p>Login route</p> },
      { path: 'bookings', element: <p>Bookings route</p> },
    ],
  }], [initialPath]);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('BroadcastChannel', undefined);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => undefined);
  mocks.getMe.mockRejectedValue(new Error('no current session'));
  mocks.login.mockResolvedValue({ user: currentUser });
  mocks.register.mockResolvedValue({ user: currentUser });
  mocks.logout.mockResolvedValue(undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('hydrates a session from the HttpOnly-cookie bootstrap request', async () => {
  mocks.getMe.mockResolvedValue({ user: currentUser });
  renderAuth();
  expect(await screen.findByText('USER')).toBeInTheDocument();
  expect(mocks.getMe).toHaveBeenCalledTimes(1);
});

it('handles a missing session without blocking the public page', async () => {
  renderAuth();
  expect(await screen.findByTestId('auth-state')).toHaveTextContent('signed-out');
  expect(screen.getByTestId('location')).toHaveTextContent('/');
});

it('updates the session after login and navigates home', async () => {
  const user = userEvent.setup();
  renderAuth('/login');
  await screen.findByText('signed-out');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  expect(mocks.login).toHaveBeenCalledTimes(1);
  expect(await screen.findByText('USER')).toBeInTheDocument();
  expect(screen.getByTestId('location')).toHaveTextContent('/');
  expect(mocks.login).toHaveBeenCalledWith({ email: currentUser.email, password: 'test-password' });
});

it('records a safe login error while preserving the rejected request', async () => {
  const user = userEvent.setup();
  mocks.login.mockRejectedValue(new Error('private upstream detail'));
  renderAuth();
  await screen.findByText('signed-out');
  await user.click(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByTestId('auth-error')).toHaveTextContent('Something went wrong. Please try again.');
  expect(screen.getByTestId('auth-state')).toHaveTextContent('signed-out');
});

it('registers and broadcasts the new session', async () => {
  const user = userEvent.setup();
  renderAuth();
  await screen.findByText('signed-out');
  await user.click(screen.getByRole('button', { name: 'Register' }));
  expect(await screen.findByText('USER')).toBeInTheDocument();
  expect(mocks.register).toHaveBeenCalledTimes(1);
});

it('clears local authentication and routes away when logout fails', async () => {
  const user = userEvent.setup();
  mocks.getMe.mockResolvedValue({ user: currentUser });
  mocks.logout.mockRejectedValue(new Error('network offline'));
  renderAuth('/bookings');
  await screen.findByText('USER');
  await user.click(screen.getByRole('button', { name: 'Log out' }));
  await waitFor(() => {
    expect(screen.getByTestId('auth-state')).toHaveTextContent('signed-out');
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
  });
});

it('refreshes the user and responds to a cross-tab logout event', async () => {
  const user = userEvent.setup();
  mocks.getMe.mockResolvedValue({ user: currentUser });
  renderAuth('/bookings');
  expect(await screen.findByTestId('auth-state')).toHaveTextContent('USER');
  await user.click(screen.getByRole('button', { name: 'Refresh' }));
  expect(mocks.getMe).toHaveBeenCalledTimes(2);

  window.history.replaceState(null, '', '/bookings');
  act(() => window.dispatchEvent(new StorageEvent('storage', {
    key: 'etbs_auth_sync', newValue: JSON.stringify({ type: 'logout', at: 1 }),
  })));
  await waitFor(() => {
    expect(screen.getByTestId('auth-state')).toHaveTextContent('signed-out');
    expect(screen.getByTestId('location')).toHaveTextContent('/login');
  });
  window.history.replaceState(null, '', '/');
});
