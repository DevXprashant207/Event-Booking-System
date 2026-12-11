import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { HomePage } from '@/pages/HomePage';

it('renders landing hero and CTA', async () => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const router = createMemoryRouter([{ path: '/', element: <RootLayout />, children: [{ index: true, element: <HomePage /> }] }]);
  render(<QueryClientProvider client={qc}><RouterProvider router={router} /></QueryClientProvider>);
  expect(await screen.findByText(/Discover moments/i)).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /Explore events/i }).length).toBeGreaterThan(0);
});
