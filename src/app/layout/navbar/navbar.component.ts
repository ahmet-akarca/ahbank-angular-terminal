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
      title: 'Spot Markets',
      items: [
        { label: 'FX Rates', route: '/markets/spot-fx' },
        { label: 'Gold & Silver', route: '/markets/spot-gold' },
        { label: 'FX Parities', route: '/markets/spot-parity' },
        { label: 'Indices', route: '/markets/spot-index' },
      ],
    },
    {
      title: 'Free Market & Banks',
      items: [
        { label: 'Free Market FX', route: '/markets/free-fx' },
        { label: 'Free Market Gold', route: '/markets/free-gold' },
        { label: 'Bank Counter Rates', route: '/markets/bank-rates' },
        { label: 'CBRT Indicative', route: '/markets/cb-fx' },
      ],
    },
    {
      title: 'Commodities',
      items: [
        { label: 'Metals', route: '/markets/commodity-metal' },
        { label: 'Energy', route: '/markets/commodity-energy' },
        { label: 'Agriculture', route: '/markets/commodity-agri' },
      ],
    },
    {
      title: 'Global & Corporate',
      items: [
        { label: 'Economic Calendar', route: '/calendar' },
        { label: 'Account & Portfolio', route: '/account' },
        { label: 'Corporate & Legal', route: '/legal/corporate' },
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
