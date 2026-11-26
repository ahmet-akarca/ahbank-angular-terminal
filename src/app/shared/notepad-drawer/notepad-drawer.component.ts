import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NotepadService } from '../../core/services/notepad.service';
import { TranslatePipe } from '../pipes/translate.pipe';

@Component({
  selector: 'app-notepad-drawer',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    @if (isOpen$ | async) {
      <aside class="notepad-card" aria-label="Trading notepad">
        <header class="notepad-card__header">
          <span>{{ 'NOTE.TITLE' | translate }}</span>
          <button type="button" (click)="close()" aria-label="Close notepad">×</button>
        </header>
        <textarea
          [value]="(note$ | async) ?? ''"
          (input)="onInput($event)"
          [placeholder]="'NOTE.PLACEHOLDER' | translate"
        ></textarea>
      </aside>
    }
  `,
  styles: [
    `
      .notepad-card {
        position: fixed;
        right: 1.25rem;
        bottom: 1.25rem;
        width: min(340px, calc(100vw - 2.5rem));
        height: 260px;
        z-index: 50;
        background: var(--bg-surface);
        border: 1px solid var(--border-strong);
        border-radius: 12px;
        box-shadow: var(--shadow-lg);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .notepad-card__header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.65rem 0.9rem;
        background: var(--bg-surface-elevated);
        border-bottom: 1px solid var(--border-subtle);
        font-weight: 600;
        font-size: 0.85rem;
        button {
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-size: 1.15rem;
          cursor: pointer;
        }
      }
      textarea {
        flex: 1;
        border: none;
        resize: none;
        padding: 0.85rem;
        background: transparent;
        color: var(--text-primary);
        font-size: 0.88rem;
        &:focus {
          outline: none;
        }
      }
    `,
  ],
})
export class NotepadDrawerComponent {
  private readonly notepadService = inject(NotepadService);
  readonly isOpen$ = this.notepadService.isOpen$;
  readonly note$ = this.notepadService.note$;

  onInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.notepadService.updateNote(value);
  }

  close(): void {
    this.notepadService.close();
  }
}
