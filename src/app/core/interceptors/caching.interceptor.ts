// app/core/interceptors/caching.interceptor.ts
import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { of, tap } from 'rxjs';
import { CacheService } from '../services/cache.service';

export const cachingInterceptor: HttpInterceptorFn = (req, next) => {
  const cacheService = inject(CacheService);

  // Cachiamo solo le richieste GET
  // Le richieste POST/PUT/DELETE modificano i dati — non vanno mai cachate
  if (req.method !== 'GET') {
    return next(req);
  }

  // Se la richiesta ha l'header 'Cache-Control: no-cache', bypassa la cache
  // Utile per forzare un refresh dei dati (es. pull-to-refresh)
  if (req.headers.get('Cache-Control') === 'no-cache') {
    return next(req);
  }

  // Controlliamo se esiste una risposta cached ancora valida
  const cachedResponse = cacheService.get(req.urlWithParams);
  if (cachedResponse) {
    // Restituiamo la risposta cached come Observable
    // of() crea un Observable che emette il valore immediatamente
    // Non facciamo nessuna chiamata HTTP — risparmio di banda e latenza
    return of(cachedResponse);
  }

  // Nessuna cache: eseguiamo la richiesta e salviamo la risposta
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) {
        // Salviamo la risposta in cache con TTL di 5 minuti
        cacheService.set(req.urlWithParams, event, 5 * 60 * 1000);
      }
    }),
  );
};
