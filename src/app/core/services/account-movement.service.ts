import { Injectable } from '@angular/core';
import { delay, map, Observable, of } from 'rxjs';

export interface AccountMovement {
  id: string;
  accountId: string;
  data: string;
  importo: number;
  causale: string;
  tipo: 'accredito' | 'addebito';
}

const MOCK_DATA: AccountMovement[] = [
  {
    id: 'movement-1',
    accountId: 'account-1',
    data: '2026-01-15',
    importo: 1500,
    causale: 'Stipendio',
    tipo: 'accredito',
  },
  {
    id: 'movement-2',
    accountId: 'account-1',
    data: '2026-01-16',
    importo: 75,
    causale: 'Spesa',
    tipo: 'addebito',
  },
  {
    id: 'movement-3',
    accountId: 'account-2',
    data: '2026-01-17',
    importo: 100,
    causale: 'Bonifico',
    tipo: 'accredito',
  },
];

@Injectable({ providedIn: 'root' })
export class AccountMovementService {
  // GET /api/accounts/:id/movements
  getMovements(accountId: string): Observable<AccountMovement[]> {
    return of(MOCK_DATA).pipe(
      delay(500),
      map((movements) => movements.filter((movement) => movement.accountId === accountId)),
    );
  }

  // GET /api/movements/:id
  getMovementById(id: string): Observable<AccountMovement> {
    return of(MOCK_DATA).pipe(
      delay(500),
      map((movements) => {
        const movement = movements.find((item) => item.id === id);
        if (!movement) {
          throw new Error(`Movimento non trovato: ${id}`);
        }
        return movement;
      }),
    );
  }
}
