import request from 'supertest';
import { createApp } from '../../src/app';

describe('Health endpoint', () => {
  it('returns 200 with ok status', async () => {
    const app = createApp();

    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      data: {
        status: 'ok',
      },
    });
  });
});
