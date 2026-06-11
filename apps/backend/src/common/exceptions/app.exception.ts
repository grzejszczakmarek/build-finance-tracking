import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode, ErrorMessages } from './error-codes.enum';

export interface ErrorDetails {
  [key: string]: any;
}

export class AppException extends HttpException {
  constructor(
    public code: ErrorCode,
    public statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
    public details?: ErrorDetails,
  ) {
    const message = ErrorMessages[code] || 'An error occurred';
    const response = {
      success: false,
      error: {
        code,
        message,
        statusCode,
        timestamp: new Date().toISOString(),
        ...(details && { details }),
      },
    };
    super(response, statusCode);
  }
}
