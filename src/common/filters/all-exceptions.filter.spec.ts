import {
  Body,
  Controller,
  Get,
  INestApplication,
  Logger,
  NotFoundException,
  Post,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { IsInt } from 'class-validator';
import request from 'supertest';
import { App } from 'supertest/types';
import { configureApp } from '../../app.setup';
import { ErrorResponse } from './all-exceptions.filter';

class SampleDto {
  @IsInt()
  quantity: number;
}

@Controller('samples')
class SampleController {
  @Get('missing')
  findMissing() {
    throw new NotFoundException('La prenda no existe');
  }

  @Get('broken')
  findBroken() {
    throw new Error('clave secreta de la base');
  }

  @Post()
  create(@Body() dto: SampleDto) {
    return dto;
  }
}

describe('AllExceptionsFilter', () => {
  let app: INestApplication<App>;
  let logError: jest.SpyInstance;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [SampleController],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  beforeEach(() => {
    logError = jest.spyOn(Logger.prototype, 'error').mockImplementation();
  });

  afterEach(() => {
    logError.mockRestore();
  });

  afterAll(async () => {
    await app.close();
  });

  it('responde los errores HTTP con el formato común y sin la query', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/samples/missing?token=abc')
      .expect(404);
    const body = response.body as ErrorResponse;

    expect(body).toEqual({
      statusCode: 404,
      error: 'Not Found',
      message: 'La prenda no existe',
      path: '/api/v1/samples/missing',
      timestamp: expect.any(String) as string,
    });
    expect(new Date(body.timestamp).toISOString()).toBe(body.timestamp);
    expect(logError).not.toHaveBeenCalled();
  });

  it('da el mismo formato a las rutas que no existen', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/unknown')
      .expect(404);

    expect(response.body).toMatchObject({
      statusCode: 404,
      path: '/api/v1/unknown',
    });
  });

  it('devuelve la lista de errores de validación', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/samples')
      .send({ quantity: 'abc' })
      .expect(400);

    expect(response.body).toMatchObject({
      error: 'Bad Request',
      message: ['quantity must be an integer number'],
    });
  });

  it('conserva el código 413 cuando el cuerpo es demasiado grande', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/samples')
      .send({ quantity: 'a'.repeat(200 * 1024) })
      .expect(413);

    expect(response.body).toMatchObject({ statusCode: 413 });
  });

  it('oculta el detalle de los errores internos y lo registra', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/samples/broken')
      .expect(500);

    expect(response.body).toMatchObject({
      statusCode: 500,
      error: 'Internal Server Error',
      message: 'Error interno del servidor',
    });
    expect(response.text).not.toContain('clave secreta');
    expect(logError).toHaveBeenCalledWith(
      'GET /api/v1/samples/broken',
      expect.stringContaining('clave secreta'),
    );
  });
});
