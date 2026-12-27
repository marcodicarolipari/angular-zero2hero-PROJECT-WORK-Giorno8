import { HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

export const timingInterceptor: HttpInterceptorFn = (req, next) => {
  const startTime = Date.now();

  return next(req).pipe(
    finalize(() => {
      const duration = Date.now() - startTime;
      const request = `${req.method} ${req.urlWithParams} — ${duration}ms`;

      console.log(`⏱ ${request}`);
      if (duration > 2000) {
        console.warn(`⚠️ SLOW REQUEST: ${request}`);
      }
    }),
  );
};
