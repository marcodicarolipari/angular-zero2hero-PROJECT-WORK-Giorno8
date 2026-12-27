import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, Input, OnChanges } from '@angular/core';
import { Observable, of } from 'rxjs';
import {
  AccountMovement,
  AccountMovementService,
} from '../../../core/services/account-movement.service';

@Component({
  selector: 'app-account-movements',
  standalone: true,
  imports: [AsyncPipe, CurrencyPipe, DatePipe],
  template: `
    @if (movements$ | async; as movements) {
      <ul>
        @for (movement of movements; track movement.id) {
          <li>
            {{ movement.data | date }} — {{ movement.causale }}:
            {{ movement.tipo === 'addebito' ? '-' : '+' }}{{ movement.importo | currency:'EUR' }}
          </li>
        } @empty {
          <li>Nessun movimento trovato.</li>
        }
      </ul>
    }
  `,
})
export class AccountMovementsComponent implements OnChanges {
  @Input({ required: true }) accountId!: string;

  private readonly movementService = inject(AccountMovementService);
  movements$: Observable<AccountMovement[]> = of([]);

  ngOnChanges(): void {
    this.movements$ = this.movementService.getMovements(this.accountId);
  }
}
