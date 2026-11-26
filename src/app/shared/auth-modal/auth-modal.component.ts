import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '../pipes/translate.pipe';

type AuthMode = 'login' | 'register' | 'reset';

@Component({
  selector: 'app-auth-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './auth-modal.component.html',
  styleUrl: './auth-modal.component.scss',
})
export class AuthModalComponent {
  private readonly fb = inject(FormBuilder);

  @Input() open = false;
  @Output() closed = new EventEmitter<void>();

  mode: AuthMode = 'login';
  statusMessage = '';

  readonly form = this.fb.group({
    fullName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.minLength(6)]],
    acceptTerms: [false],
  });

  setMode(mode: AuthMode): void {
    this.mode = mode;
    this.statusMessage = '';
  }

  submit(): void {
    if (this.form.get('email')?.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const labels: Record<AuthMode, string> = {
      login: 'Signed in to AhBank Terminal (demo session).',
      register: 'Account registration submitted (demo mode).',
      reset: 'Password reset instructions sent to your email (demo mode).',
    };
    this.statusMessage = labels[this.mode];
  }

  close(): void {
    this.statusMessage = '';
    this.closed.emit();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open) {
      this.close();
    }
  }
}
