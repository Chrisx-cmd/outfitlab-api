import { Body, Controller, INestApplication, Post } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';
import request from 'supertest';
import { App } from 'supertest/types';
import { configureApp } from './app.setup';

class SampleDto {
  @Type(() => Number)
  @IsInt()
  quantity: number;
}

@Controller('samples')
class SampleController {
  @Post()
  create(@Body() dto: SampleDto) {
    return { quantity: dto.quantity };
  }
}

describe('configureApp', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [SampleController],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('publica las rutas bajo api/v1', async () => {
    await request(app.getHttpServer())
      .post('/samples')
      .send({ quantity: 1 })
      .expect(404);
  });

  it('convierte los datos al tipo del DTO', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/samples')
      .send({ quantity: '2' })
      .expect(201)
      .expect({ quantity: 2 });
  });

  it('rechaza datos inválidos', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/samples')
      .send({ quantity: 'abc' })
      .expect(400);
  });

  it('rechaza propiedades que no están en el DTO', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/samples')
      .send({ quantity: 1, role: 'admin' })
      .expect(400);
  });
});
