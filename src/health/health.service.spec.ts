import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { HealthService } from './health.service';

describe('HealthService', () => {
  const query = jest.fn();
  const service = new HealthService({ query } as unknown as DataSource);

  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('informa que la base de datos está conectada', async () => {
    query.mockResolvedValueOnce([]);

    await expect(service.check()).resolves.toEqual({
      status: 'ok',
      database: 'conectada',
    });
  });

  it('responde 503 si la base de datos falla', async () => {
    query.mockRejectedValueOnce(new Error('sin conexión'));

    await expect(service.check()).rejects.toThrow(ServiceUnavailableException);
  });
});
