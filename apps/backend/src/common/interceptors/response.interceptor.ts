import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Response } from 'express';

export interface WrappedResponse<T> {
  success: boolean;
  data: T;
  meta: { timestamp: string };
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, WrappedResponse<T> | undefined> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<WrappedResponse<T> | undefined> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<Response>();
    return next.handle().pipe(
      map((data) => {
        if (data === undefined || data === null) {
          response.status(HttpStatus.NO_CONTENT);
          return undefined;
        }
        return {
          success: true,
          data,
          meta: {
            timestamp: new Date().toISOString(),
          },
        };
      }),
    );
  }
}
