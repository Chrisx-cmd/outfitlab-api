import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { HealthResponseDto } from './dto/health-response.dto';

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly dataSource: DataSource) {}

  async check(): Promise<HealthResponseDto> {
    try {
      await this.dataSource.query('SELECT 1');
    } catch {
      this.logger.error('La consulta de comprobación falló');

      throw new ServiceUnavailableException(
        'La base de datos no está disponible',
      );
    }

    return {
      status: 'ok',
      database: 'conectada',
    };
  }
}
