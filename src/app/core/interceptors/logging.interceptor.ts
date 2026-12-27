// app/core/interceptors/logging.interceptor.ts
import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap, finalize } from 'rxjs';
import { LoggingService } from '../services/logging.service';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggingService);
  // Registriamo il timestamp di inizio per calcolare la durata
  const startTime = Date.now();
  // ID univoco per correlare log di request e response (utile per debug)
  const requestId = crypto.randomUUID();

  logger.debug(`[HTTP ▶] [${requestId}] ${req.method} ${req.urlWithParams}`);

  return next(req).pipe(
    // tap: esegue side effects senza modificare il flusso
    // Usiamo tap per loggare le risposte di successo
    tap((event) => {
      if (event instanceof HttpResponse) {
        const duration = Date.now() - startTime;
        logger.debug(
          `[HTTP ✓] [${requestId}] ${req.method} ${req.urlWithParams} → ${event.status} (${duration}ms)`,
        );
        // In produzione, potresti loggare su un servizio esterno (Datadog, Elastic)
        // le chiamate lente (es. duration > 2000ms) per monitoraggio performance
        if (duration > 2000) {
          logger.warn(
            `[HTTP ⚠ SLOW] ${req.urlWithParams} ha impiegato ${duration}ms`,
          );
        }
      }
    }),
    // finalize: eseguito sempre, sia su successo che su errore
    // Usato per cleanup (es. nascondere spinner globale)
    finalize(() => {
      // Qui potremmo decrementare un contatore di richieste in corso
      // per gestire uno spinner globale di loading
    }),
  );
};
