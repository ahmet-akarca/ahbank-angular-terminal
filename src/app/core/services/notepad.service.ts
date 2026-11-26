import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

const NOTE_STORAGE_KEY = 'marsneo_saved_note';

@Injectable({ providedIn: 'root' })
export class NotepadService {
  private readonly isOpenSubject = new BehaviorSubject<boolean>(false);
  private readonly noteSubject = new BehaviorSubject<string>(this.loadNote());

  readonly isOpen$ = this.isOpenSubject.asObservable();
  readonly note$ = this.noteSubject.asObservable();

  toggle(): void {
    this.isOpenSubject.next(!this.isOpenSubject.value);
  }

  close(): void {
    this.isOpenSubject.next(false);
  }

  updateNote(content: string): void {
    this.noteSubject.next(content);
    try {
      localStorage.setItem(NOTE_STORAGE_KEY, content);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  private loadNote(): string {
    try {
      return localStorage.getItem(NOTE_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  }
}
