// app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { timingInterceptor } from './core/interceptors/timing.interceptor';
import { loggingInterceptor } from './core/interceptors/logging.interceptor';
import { cachingInterceptor } from './core/interceptors/caching.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(
      // withInterceptors: registra i functional interceptors nell'ordine specificato
      // L'ordine è importante: la richiesta attraversa la pipeline da sinistra a destra
      // La risposta torna da destra a sinistra
      //
      // Ordine consigliato enterprise:
      // 1. Auth: aggiunge il token (deve essere il primo — così logging vede già il token)
      // 2. Timing: misura la durata delle richieste
      // 3. Logging: logga tutte le richieste con token
      // 4. Caching: controlla la cache prima di fare la richiesta vera
      // 5. Error: gestisce gli errori di TUTTE le richieste (incluso il retry del token)
      withInterceptors([
        authInterceptor,
        timingInterceptor,
        loggingInterceptor,
        cachingInterceptor,
        errorInterceptor,
      ]),
    ),
  ],
};
