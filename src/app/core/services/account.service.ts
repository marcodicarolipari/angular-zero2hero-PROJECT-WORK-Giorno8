// app/core/services/account.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// Tipi generati dallo Swagger/OpenAPI spec del backend bancario
// In un progetto reale, questi vengono generati con openapi-generator-cli:
// npx openapi-generator-cli generate -i swagger.json -g typescript-angular -o src/app/api
export interface Account {
  id: string;
  iban: string;
  saldo: number;
  valuta: 'EUR' | 'USD' | 'GBP';
  titolare: string;
}

export interface Transaction {
  id: string;
  data: string; // ISO 8601
  importo: number;
  causale: string;
  note?: string; // Può contenere HTML ricco — VA SANITIZZATO
  tipo: 'accredito' | 'addebito';
}

export interface TransactionPage {
  data: Transaction[];
  total: number;
  page: number;
  pageSize: number;
}

@Injectable({ providedIn: 'root' })
export class AccountService {
  private http = inject(HttpClient);
  // API base URL: proviene dall'environment (dev/staging/prod)
  private apiUrl = `${environment.apiBaseUrl}/accounts`;

  getAccount(accountId: string): Observable<Account> {
    return this.http.get<Account>(`${this.apiUrl}/${accountId}`);
    // L'auth interceptor aggiunge automaticamente il token JWT
    // L'error interceptor gestisce automaticamente gli errori HTTP
    // Il componente riceve solo il dato pulito o un errore gestito
  }

  getTransactions(
    accountId: string,
    page: number = 1,
    pageSize: number = 20,
  ): Observable<TransactionPage> {
    // HttpParams: modo type-safe per costruire query string
    // Evita l'interpolazione manuale che può causare problemi con caratteri speciali
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<TransactionPage>(
      `${this.apiUrl}/${accountId}/transactions`,
      { params },
    );
  }

  updateTransactionNote(txId: string, note: string): Observable<Transaction> {
    // PATCH per aggiornamenti parziali (solo la nota)
    // Il backend deve validare e sanitizzare il contenuto HTML lato server
    // La sanitizzazione frontend è necessaria ma NON sufficiente
    return this.http.patch<Transaction>(`${this.apiUrl}/transactions/${txId}`, {
      note,
    });
  }
}
