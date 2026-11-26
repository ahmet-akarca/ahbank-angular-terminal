import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { interval, map, startWith } from 'rxjs';
import { NavSection } from '../../core/models/market.model';
import { MarketDataService } from '../../core/services/market-data.service';
import { NotepadService } from '../../core/services/notepad.service';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent {
  private readonly marketService = inject(MarketDataService);
  private readonly themeService = inject(ThemeService);
  private readonly notepadService = inject(NotepadService);

  @Output() openAuth = new EventEmitter<void>();

  isMenuOpen = false;
  readonly theme$ = this.themeService.theme$;
  readonly isLive$ = this.marketService.isLive$;
  readonly clock$ = interval(1000).pipe(
    startWith(0),
    map(() => new Date().toTimeString().slice(0, 8)),
  );

  readonly navSections: readonly NavSection[] = [
    {
      title: 'Foreign Exchange (ECB)',
      items: [
        { label: 'TRY Pairs', route: '/markets/fx-try' },
        { label: 'Major Pairs', route: '/markets/fx-major' },
        { label: 'Cross Parities', route: '/markets/fx-cross' },
      ],
    },
    {
      title: 'Metals & Digital Assets',
      items: [
        { label: 'Gold (XAU & Gram)', route: '/markets/precious-metals' },
        { label: 'Crypto (BTC & ETH)', route: '/markets/crypto' },
      ],
    },
    {
      title: 'Sessions & Account',
      items: [
        { label: 'Global Exchanges', route: '/calendar' },
        { label: 'Account & Portfolio', route: '/account' },
      ],
    },
    {
      title: 'Corporate',
      items: [
        { label: 'About AhBank', route: '/legal/corporate' },
        { label: 'Terms & Privacy', route: '/legal/terms' },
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
