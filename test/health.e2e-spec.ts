import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { createTestApp } from './utils/create-test-app';

describe('Salud (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('usa la base de datos de pruebas', () => {
    expect(app.get(DataSource).options.database).toBe(process.env.DB_TEST_NAME);
  });

  it('GET /api/v1/health responde que todo funciona', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect({ status: 'ok', database: 'conectada' });
  });

  it('una ruta inexistente responde con el formato único de error', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/no-existe')
      .expect(404);

    expect(response.body).toEqual({
      statusCode: 404,
      error: 'Not Found',
      message: 'Cannot GET /api/v1/no-existe',
      path: '/api/v1/no-existe',
      timestamp: expect.any(String) as string,
    });
  });

  it('un JSON mal escrito responde 400', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/health')
      .set('Content-Type', 'application/json')
      .send('{mal')
      .expect(400);

    expect(response.body).toMatchObject({
      statusCode: 400,
      error: 'Bad Request',
      message: expect.any(String) as string,
      path: '/api/v1/health',
    });
  });
});
