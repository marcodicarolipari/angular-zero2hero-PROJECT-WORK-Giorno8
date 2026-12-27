// app/features/account/transactions/transaction-note/transaction-note.component.ts
import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

// Scenario reale: le note dei movimenti bancari possono contenere
// HTML ricco (grassetto, link a documenti PDF, importi formattati)
// proveniente dal sistema di back-office della banca.
@Component({
  selector: 'app-transaction-note',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="transaction-note">
      <h4>Note Movimento</h4>

      <!-- SBAGLIATO: [innerHTML] senza sanitizzazione — VULNERABILE A XSS -->
      <!-- Se noteHtml contiene <script>...</script> o onerror= o href="javascript:..."
           verrà eseguito nel browser dell'utente -->
      <!--
      <div [innerHTML]="rawNoteFromApi"></div>
      -->

      <!-- CORRETTO: [innerHTML] con valore sanitizzato da DomSanitizer -->
      <!-- Angular mostra un warning nella console se usi [innerHTML] con un valore non SafeHtml -->
      <div [innerHTML]="safeNoteHtml"></div>

      <!-- Per confronto: interpolazione {{ }} è SEMPRE sicura -->
      <!-- Angular converte automaticamente < > " in entità HTML — nessun XSS possibile -->
      <p>Testo note (sicuro): {{ rawNoteFromApi }}</p>
    </div>
  `,
})
export class TransactionNoteComponent implements OnInit {
  // Input: nota grezza dall'API — potenzialmente malevola
  @Input() rawNoteFromApi: string = '';

  // SafeHtml: tipo Angular che indica "questo HTML è stato verificato"
  safeNoteHtml!: SafeHtml;

  constructor(private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    // OPZIONE 1: sanitize() — RACCOMANDATO
    // Rimuove tag e attributi pericolosi (<script>, onerror=, href="javascript:")
    // Mantiene la formattazione sicura (<b>, <i>, <a href="https://...">, <br>)
    this.safeNoteHtml =
      this.sanitizer.sanitize(
        SecurityContext.HTML, // Contesto: stiamo sanitizzando per innerHTML
        this.rawNoteFromApi,
      ) ?? '';

    // OPZIONE 2: bypassSecurityTrustHtml() — USA CON ESTREMA CAUTELA
    // Dice ad Angular "fidati di questo HTML, non sanitizzare"
    // DA USARE SOLO se l'HTML proviene da una fonte COMPLETAMENTE controllata
    // (es. template HTML generato dal tuo stesso backend, non da input utente)
    // MAI su dati provenienti da input utente o API esterne non controllate
    // this.safeNoteHtml = this.sanitizer.bypassSecurityTrustHtml(this.rawNoteFromApi);
  }
}
