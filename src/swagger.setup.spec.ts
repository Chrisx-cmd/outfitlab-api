import { INestApplication } from '@nestjs/common';
import { OpenAPIObject } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { configureApp } from './app.setup';
import { configureSwagger } from './swagger.setup';

describe('configureSwagger', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    configureSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('muestra la documentación en api/docs', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/docs')
      .redirects(1)
      .expect(200);

    expect(response.text).toContain('swagger-ui');
  });

  it('documenta las rutas con el prefijo api/v1', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    const document = response.body as OpenAPIObject;

    expect(document.info.title).toBe('OutfitLab API');
    expect(Object.keys(document.paths)).toEqual(['/api/v1']);
  });
});
