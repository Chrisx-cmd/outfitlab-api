import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const SWAGGER_PATH = 'api/docs';

export function configureSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('OutfitLab API')
    .setDescription('Backend del armario virtual con avatar personalizado')
    .setVersion('1.0')
    .build();

  SwaggerModule.setup(SWAGGER_PATH, app, () =>
    SwaggerModule.createDocument(app, config),
  );
}
