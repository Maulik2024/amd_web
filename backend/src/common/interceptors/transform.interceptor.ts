import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: Record<string, any>;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    const http = context.switchToHttp();
    const response = http.getResponse();

    return next.handle().pipe(
      map((result) => {
        const statusCode = response.statusCode;
        // Allow handlers to return { data, meta, message } to control the envelope
        if (result && typeof result === 'object' && 'data' in result && ('meta' in result || 'message' in result)) {
          return {
            success: true,
            statusCode,
            message: result.message ?? 'Success',
            data: result.data,
            meta: result.meta,
            timestamp: new Date().toISOString(),
          };
        }
        return {
          success: true,
          statusCode,
          message: 'Success',
          data: result,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
