import { Component, inject, Input, OnChanges, SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-movement-note',
  standalone: true,
  template: `<div [innerHTML]="sanitizedNote"></div>`,
})
export class MovementNoteComponent implements OnChanges {
  @Input() note = '';

  private readonly sanitizer = inject(DomSanitizer);
  sanitizedNote: string | null = null;

  ngOnChanges(): void {
    this.sanitizedNote = this.sanitizer.sanitize(SecurityContext.HTML, this.note);
  }
}
