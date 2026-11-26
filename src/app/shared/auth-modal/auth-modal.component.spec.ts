import { TestBed } from '@angular/core/testing';
import { AuthModalComponent } from './auth-modal.component';

describe('AuthModalComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthModalComponent],
    }).compileComponents();
  });

  it('should switch between login, register, and reset modes', async () => {
    const fixture = TestBed.createComponent(AuthModalComponent);
    fixture.componentInstance.open = true;
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('h2')?.textContent).toContain('Sign In to AhBank');

    const tabs = el.querySelectorAll('.mode-tabs button');
    (tabs[1] as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(el.querySelector('h2')?.textContent).toContain('Create Account');

    (tabs[2] as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(el.querySelector('h2')?.textContent).toContain('Reset Password');
  });
});
