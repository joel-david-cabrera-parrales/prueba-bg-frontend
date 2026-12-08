import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiRequestError } from '../../shared/models/api-request-error.model';

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        const apiError: ApiRequestError = {
          status: error.status,
          message: resolveErrorMessage(error),
          error: error.error,
        };

        return throwError(() => apiError);
      }

      return throwError(() => error);
    }),
  );
};

function resolveErrorMessage(error: HttpErrorResponse): string {
  if (typeof error.error === 'string' && error.error.trim().length > 0) {
    return error.error;
  }

  const message = error.error?.message;
  if (typeof message === 'string' && message.trim().length > 0) {
    return message;
  }

  if (error.status === 0) {
    return 'No se pudo conectar con el servidor.';
  }

  return error.statusText || 'Ocurrió un error inesperado.';
}
