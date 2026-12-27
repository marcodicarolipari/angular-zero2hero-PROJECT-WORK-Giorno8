// app/core/interceptors/auth.interceptor.ts
import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpErrorResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

// HttpInterceptorFn: tipo del functional interceptor
// req: la richiesta in uscita
// next: funzione per passare la richiesta al prossimo interceptor (o al server)
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Alcune route non richiedono il token (es. login, endpoint pubblici)
  // Usiamo un header custom per indicare che la richiesta è pubblica
  // Altrimenti, controlliamo se la URL è nella lista delle URL pubbliche
  const isPublicUrl =
    req.url.includes('/auth/login') || req.url.includes('/auth/refresh');
  if (isPublicUrl) {
    // Passiamo la richiesta senza token
    return next(req);
  }

  // Otteniamo il token dall'AuthService (che lo legge dalla memoria, NON da localStorage)
  // Best practice sicurezza: i token JWT non vanno mai in localStorage in produzione
  // (vulnerabili a XSS). Vanno in memoria o in HttpOnly cookie.
  const token = authService.getAccessToken();

  // req.clone() crea una copia immutabile della richiesta con il nuovo header
  // Non puoi modificare req direttamente — è immutabile per design
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    // Gestiamo il 401 (Unauthorized) qui, nell'auth interceptor
    // Un 401 significa "token scaduto" → proviamo a fare il refresh
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !req.url.includes('/auth/refresh')) {
        // Tentiamo il refresh del token
        return authService.refreshToken().pipe(
          switchMap((newToken) => {
            // Refresh riuscito: riproviamo la richiesta originale con il nuovo token
            const retryReq = req.clone({
              setHeaders: { Authorization: `Bearer ${newToken.accessToken}` },
            });
            return next(retryReq);
          }),
          catchError((refreshError) => {
            // Refresh fallito: sessione scaduta → redirect al login
            // Questo è il "logout forzato" che vedi in tutti i portali bancari
            authService.logout();
            router.navigate(['/login'], {
              queryParams: { reason: 'session-expired' },
            });
            return throwError(() => refreshError);
          }),
        );
      }
      // Per tutti gli altri errori, rilanciano (gestiti dall'error interceptor)
      return throwError(() => error);
    }),
  );
};
