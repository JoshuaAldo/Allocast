import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '@allocast/types';

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const httpContext = context.switchToHttp();
    const response = httpContext.getResponse();

    return next.handle().pipe(
      map((res) => {
        // If the service/controller already provided a structured object with data & meta
        if (
          res &&
          typeof res === 'object' &&
          'data' in res &&
          ('meta' in res || 'message' in res)
        ) {
          return {
            success: true,
            statusCode: response.statusCode,
            message: res.message,
            data: res.data,
            meta: res.meta,
          };
        }

        return {
          success: true,
          statusCode: response.statusCode,
          data: res,
        };
      }),
    );
  }
}
