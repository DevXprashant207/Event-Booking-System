import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { AdminRoute, ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { renderWithClient } from '../utils/renderWithClient';

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  register: vi.fn(),
  state: {} as { isAuthenticated: boolean; isLoading: boolean; user: { role: 'USER' | 'ADMIN' } | null },
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ ...mocks.state, login: mocks.login, register: mocks.register }),
}));

function authRoutes() {
  return [
    { path: '/', element: <p>Home page</p> },
    { path: '/login', element: <LoginPage /> },
    { path: '/register', element: <RegisterPage /> },
    { path: '/protected', element: <ProtectedRoute><p>Protected page</p></ProtectedRoute> },
    { path: '/admin', element: <AdminRoute><p>Admin page</p></AdminRoute> },
  ];
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.login.mockResolvedValue({ user: { role: 'USER' } });
  mocks.register.mockResolvedValue({ user: { role: 'USER' } });
  mocks.state = { isAuthenticated: false, isLoading: false, user: null };
});

it('submits email and password and returns to the home page after login', async () => {
  const user = userEvent.setup();
  renderWithClient(authRoutes(), ['/login']);

  await user.type(screen.getByLabelText('Email address'), 'attendee@example.test');
  await user.type(screen.getByLabelText('Password'), 'correct-horse-battery');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));

  expect(mocks.login).toHaveBeenCalledWith({ email: 'attendee@example.test', password: 'correct-horse-battery' });
  expect(await screen.findByText('Home page')).toBeInTheDocument();
});

it('shows a safe error when login fails', async () => {
  const user = userEvent.setup();
  mocks.login.mockRejectedValue(new Error('private backend details'));
  renderWithClient(authRoutes(), ['/login']);

  await user.type(screen.getByLabelText('Email address'), 'attendee@example.test');
  await user.type(screen.getByLabelText('Password'), 'invalid-password');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));

  expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
  expect(screen.queryByText('private backend details')).not.toBeInTheDocument();
});

it('blocks short passwords before sending a registration request', async () => {
  const user = userEvent.setup();
  renderWithClient(authRoutes(), ['/register']);

  await user.type(screen.getByLabelText('Full name'), 'Taylor Example');
  await user.type(screen.getByLabelText('Email address'), 'taylor@example.test');
  await user.type(screen.getByLabelText('Password'), 'short');
  await user.click(screen.getByRole('button', { name: 'Create account' }));

  expect(await screen.findByText('Password must be at least 8 characters long.')).toBeInTheDocument();
  expect(mocks.register).not.toHaveBeenCalled();
});

it('submits a valid registration and navigates home', async () => {
  const user = userEvent.setup();
  renderWithClient(authRoutes(), ['/register']);

  await user.type(screen.getByLabelText('Full name'), 'Taylor Example');
  await user.type(screen.getByLabelText('Email address'), 'taylor@example.test');
  await user.type(screen.getByLabelText('Password'), 'long-enough-password');
  await user.click(screen.getByRole('button', { name: 'Create account' }));

  expect(mocks.register).toHaveBeenCalledWith({
    name: 'Taylor Example', email: 'taylor@example.test', password: 'long-enough-password',
  });
  expect(await screen.findByText('Home page')).toBeInTheDocument();
});

it('redirects unauthenticated protected-route visitors to login', async () => {
  renderWithClient(authRoutes(), ['/protected']);
  expect(await screen.findByText('Welcome back')).toBeInTheDocument();
  expect(screen.queryByText('Protected page')).not.toBeInTheDocument();
});

it('denies regular users and admits admins to the admin route', async () => {
  mocks.state = { isAuthenticated: true, isLoading: false, user: { role: 'USER' } };
  const denied = renderWithClient(authRoutes(), ['/admin']);
  expect(await screen.findByText('Home page')).toBeInTheDocument();
  denied.unmount();

  mocks.state = { isAuthenticated: true, isLoading: false, user: { role: 'ADMIN' } };
  renderWithClient(authRoutes(), ['/admin']);
  expect(await screen.findByText('Admin page')).toBeInTheDocument();
});
