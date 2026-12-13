import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router-dom';
import { SearchBar } from '@/components/home/SearchBar';

function CurrentLocation() {
  const location = useLocation();
  return <output data-testid="current-location">{`${location.pathname}${location.search}`}</output>;
}

it('searches by venue and carries the selected date and category to event results', async () => {
  const user = userEvent.setup();
  const router = createMemoryRouter([
    { path: '/', element: <><SearchBar /><CurrentLocation /></> },
    { path: '/events', element: <CurrentLocation /> },
  ]);

  render(<RouterProvider router={router} />);
  await user.type(screen.getByPlaceholderText('City or venue'), '  City Center  ');
  await user.type(document.querySelector('input[type="date"]')!, '2026-07-20');
  await user.selectOptions(screen.getByRole('combobox'), 'music');
  await user.click(screen.getByRole('button', { name: /search/i }));

  expect(await screen.findByTestId('current-location')).toHaveTextContent(
    '/events?venue=City+Center&dateFrom=2026-07-20&category=music',
  );
});
