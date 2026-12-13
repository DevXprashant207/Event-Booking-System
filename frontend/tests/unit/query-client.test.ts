import { queryClient } from '@/lib/queryClient';

it('keeps API query retries bounded and avoids focus refetches', () => {
  const options = queryClient.getDefaultOptions().queries;

  expect(options).toMatchObject({ retry: 1, refetchOnWindowFocus: false, staleTime: 30_000 });
});
