import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { STATUS_CODES } from 'http';

export interface ErrorResponse {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: string;
}

const INTERNAL_ERROR_MESSAGE = 'Error interno del servidor';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const path = request.originalUrl.split('?')[0];
    const { statusCode, message } = this.resolve(exception);

    if (statusCode >= 500) {
      this.logger.error(
        `${request.method} ${path}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    if (response.headersSent) {
      response.end();
      return;
    }

    const body: ErrorResponse = {
      statusCode,
      error: STATUS_CODES[statusCode] ?? 'Error',
      message,
      path,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(body);
  }

  private resolve(
    exception: unknown,
  ): Pick<ErrorResponse, 'statusCode' | 'message'> {
    if (exception instanceof HttpException) {
      return {
        statusCode: exception.getStatus(),
        message: this.getHttpMessage(exception),
      };
    }

    if (this.isClientError(exception)) {
      return { statusCode: exception.statusCode, message: exception.message };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: INTERNAL_ERROR_MESSAGE,
    };
  }

  private getHttpMessage(exception: HttpException): string | string[] {
    const response = exception.getResponse();

    if (typeof response === 'object' && 'message' in response) {
      return response.message as string | string[];
    }

    return exception.message;
  }

  // Errores 4xx de Express, como un cuerpo demasiado grande (413).
  private isClientError(
    exception: unknown,
  ): exception is Error & { statusCode: number } {
    return (
      exception instanceof Error &&
      'statusCode' in exception &&
      typeof exception.statusCode === 'number' &&
      exception.statusCode >= 400 &&
      exception.statusCode < 500
    );
  }
}
