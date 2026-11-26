import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { interval, map, startWith } from 'rxjs';
import { NavSection } from '../../core/models/market.model';
import { I18nService } from '../../core/services/i18n.service';
import { MarketDataService } from '../../core/services/market-data.service';
import { NotepadService } from '../../core/services/notepad.service';
import { ThemeService } from '../../core/services/theme.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  private readonly marketService = inject(MarketDataService);
  private readonly themeService = inject(ThemeService);
  private readonly notepadService = inject(NotepadService);
  private readonly i18nService = inject(I18nService);

  @Output() openAuth = new EventEmitter<void>();

  isMenuOpen = false;
  readonly theme$ = this.themeService.theme$;
  readonly lang$ = this.i18nService.lang$;
  readonly isLive$ = this.marketService.isLive$;
  readonly clock$ = interval(1000).pipe(
    startWith(0),
    map(() => new Date().toTimeString().slice(0, 8)),
  );

  readonly navSections: readonly NavSection[] = [
    {
      title: 'MENU.FX_ECB',
      items: [
        { label: 'MENU.TRY_PAIRS', route: '/markets/fx-try' },
        { label: 'MENU.MAJOR_PAIRS', route: '/markets/fx-major' },
        { label: 'MENU.CROSS_PARITIES', route: '/markets/fx-cross' },
      ],
    },
    {
      title: 'MENU.METALS_CRYPTO',
      items: [
        { label: 'MENU.GOLD', route: '/markets/precious-metals' },
        { label: 'MENU.CRYPTO', route: '/markets/crypto' },
      ],
    },
    {
      title: 'MENU.SESSIONS_ACC',
      items: [
        { label: 'MENU.GLOBAL_EX', route: '/calendar' },
        { label: 'MENU.ACC_PORTFOLIO', route: '/account' },
      ],
    },
    {
      title: 'MENU.CORPORATE',
      items: [
        { label: 'MENU.ABOUT', route: '/legal/corporate' },
        { label: 'MENU.TERMS', route: '/legal/terms' },
      ],
    },
  ];

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.marketService.setSearchQuery(value);
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }

  toggleLive(): void {
    this.marketService.toggleLiveFeed();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  toggleLanguage(): void {
    this.i18nService.toggleLanguage();
  }

  toggleNotepad(): void {
    this.notepadService.toggle();
  }

  toggleFullscreen(): void {
    if (typeof document === 'undefined') return;
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }
}
