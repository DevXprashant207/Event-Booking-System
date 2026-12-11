import { createApp } from '../../src/app';

describe('Server startup', () => {
  it('starts and listens on an ephemeral port', async () => {
    const app = createApp();
    const server = app.listen(0);

    await new Promise<void>((resolve, reject) => {
      server.once('listening', () => resolve());
      server.once('error', reject);
    });

    const address = server.address();
    expect(address).not.toBeNull();
    if (address && typeof address === 'object') {
      expect(address.port).toBeGreaterThan(0);
    }

    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });
});
