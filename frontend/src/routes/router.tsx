import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'events', element: <PlaceholderPage title="Events" description="Event discovery, search, and filters will be built in Phase 4." /> },
      { path: 'login', element: <PlaceholderPage title="Login" description="Authentication UI and backend integration will be built in Phase 3." /> },
      { path: 'register', element: <PlaceholderPage title="Create account" description="Registration UI and backend integration will be built in Phase 3." /> },
      { path: 'bookings', element: <PlaceholderPage title="My bookings" description="Booking history and cancellation will be built in Phase 5." /> },
      { path: 'admin', element: <PlaceholderPage title="Admin dashboard" description="Admin event management will be built in Phase 6." /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
