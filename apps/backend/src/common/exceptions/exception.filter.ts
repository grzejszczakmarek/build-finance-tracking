import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { AppException } from './app.exception';
import { ErrorCode } from './error-codes.enum';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: any = {
      success: false,
      error: {
        code: ErrorCode.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        timestamp: new Date().toISOString(),
      },
    };

    if (exception instanceof AppException) {
      statusCode = exception.statusCode;
      body = exception.getResponse();
    } else if (exception instanceof Error) {
      // Handle validation errors or other built-in errors
      if ((exception as any).response) {
        const exResponse = (exception as any).response;
        statusCode = (exception as any).status || HttpStatus.BAD_REQUEST;
        
        // Format validation errors
        if (exResponse.message && Array.isArray(exResponse.message)) {
          body = {
            success: false,
            error: {
              code: ErrorCode.VALIDATION_FAILED,
              message: 'Validation failed',
              statusCode,
              timestamp: new Date().toISOString(),
              details: {
                validationErrors: exResponse.message,
              },
            },
          };
        } else {
          body = {
            success: false,
            error: {
              code: ErrorCode.INTERNAL_SERVER_ERROR,
              message: exResponse.message || exception.message,
              statusCode,
              timestamp: new Date().toISOString(),
            },
          };
        }
      } else {
        body.error.message = exception.message;
      }
    }

    response.status(statusCode).json(body);
  }
}
