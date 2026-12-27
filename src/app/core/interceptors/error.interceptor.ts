// app/core/interceptors/error.interceptor.ts
import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { Router } from '@angular/router';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      // Distinguiamo tra errori HTTP (risposta del server) e errori di rete
      // error.status === 0: nessuna risposta dal server (offline, CORS, timeout)
      if (error.status === 0) {
        notifications.showError(
          'Connessione assente. Verifica la tua connessione internet.',
        );
        return throwError(() => error);
      }

      // Gestiamo i codici HTTP standard secondo le best practice REST
      switch (error.status) {
        case 400:
          // Bad Request: errore di validazione lato server
          // Mostriamo il messaggio specifico dell'API se disponibile
          notifications.showError(
            error.error?.message ?? 'Dati non validi. Verifica i campi.',
          );
          break;

        case 401:
          // Unauthorized: gestito già nell'auth interceptor (refresh token)
          // Se arriva qui, significa che il refresh è fallito — non fare nulla
          // Il redirect al login è già stato gestito nell'auth interceptor
          break;

        case 403:
          // Forbidden: autenticato ma non autorizzato
          notifications.showError('Non hai i permessi per questa operazione.');
          router.navigate(['/dashboard']);
          break;

        case 404:
          notifications.showWarning(
            'La risorsa richiesta non è stata trovata.',
          );
          break;

        case 422:
          // Unprocessable Entity: errore di business logic (es. saldo insufficiente)
          notifications.showError(
            error.error?.message ?? 'Operazione non elaborabile.',
          );
          break;

        case 500:
        case 502:
        case 503:
          // Errori server: non mostriamo dettagli tecnici all'utente finale
          // (potrebbero rivelare informazioni sull'architettura — security by obscurity)
          notifications.showError('Errore del server. Riprova più tardi.');
          // In produzione: logghiamo l'errore completo su Sentry/Datadog
          console.error('[HTTP 5xx]', error);
          break;

        default:
          notifications.showError('Si è verificato un errore imprevisto.');
      }

      // Rilancia l'errore: i componenti possono comunque gestirlo localmente se necessario
      return throwError(() => error);
    }),
  );
};
