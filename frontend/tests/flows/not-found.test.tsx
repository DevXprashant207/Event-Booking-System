import { screen } from '@testing-library/react';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { renderWithClient } from '../utils/renderWithClient';

it('explains an unknown route and links back home', () => {
  renderWithClient([{ path: '*', element: <NotFoundPage /> }], ['/missing-route']);

  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Go home' })).toHaveAttribute('href', '/');
});
