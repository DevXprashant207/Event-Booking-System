import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

/** Blocks unauthenticated users from protected pages. */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  // Wait for /auth/me bootstrap so refresh doesn't incorrectly redirect logged-in users.
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

/** Blocks non-admin users from admin-only pages. */
export function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}
