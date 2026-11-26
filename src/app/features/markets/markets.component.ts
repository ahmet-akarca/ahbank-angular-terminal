import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BehaviorSubject, Observable, combineLatest, map, switchMap } from 'rxjs';
import { MarketCategory, MarketInstrument } from '../../core/models/market.model';
import { MarketDataService } from '../../core/services/market-data.service';
import { TradeService } from '../../core/services/trade.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

interface CategoryTab {
  readonly id: MarketCategory;
  readonly labelKey: string;
}

type SortKey = 'symbol' | 'bid' | 'changePct';

@Component({
  selector: 'app-markets',
  standalone: true,
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './markets.component.html',
  styleUrl: './markets.component.scss',
})
export class MarketsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly marketService = inject(MarketDataService);
  private readonly tradeService = inject(TradeService);
  private readonly watchlistService = inject(WatchlistService);

  private readonly sortSubject = new BehaviorSubject<{ key: SortKey; dir: 1 | -1 }>({
    key: 'symbol',
    dir: 1,
  });

  readonly sort$ = this.sortSubject.asObservable();
  readonly watchlistIds$ = this.watchlistService.watchlistIds$;

  readonly tabs: readonly CategoryTab[] = [
    { id: 'fx-try', labelKey: 'MENU.TRY_PAIRS' },
    { id: 'fx-major', labelKey: 'MENU.MAJOR_PAIRS' },
    { id: 'fx-cross', labelKey: 'MENU.CROSS_PARITIES' },
    { id: 'precious-metals', labelKey: 'MENU.GOLD' },
    { id: 'crypto', labelKey: 'MENU.CRYPTO' },
  ];

  readonly activeCategory$: Observable<MarketCategory> = this.route.paramMap.pipe(
    map((params) => (params.get('category') as MarketCategory) || 'fx-try'),
  );

  readonly instruments$: Observable<MarketInstrument[]> = combineLatest([
    this.activeCategory$.pipe(
      switchMap((category) => this.marketService.getByCategories$([category])),
    ),
    this.sort$,
  ]).pipe(
    map(([items, sort]) =>
      [...items].sort((a, b) => {
        if (sort.key === 'symbol') {
          return a.symbol.localeCompare(b.symbol) * sort.dir;
        }
        return (a[sort.key] - b[sort.key]) * sort.dir;
      }),
    ),
  );

  setSort(key: SortKey): void {
    const current = this.sortSubject.value;
    this.sortSubject.next({
      key,
      dir: current.key === key ? (current.dir === 1 ? -1 : 1) : 1,
    });
  }

  toggleWatch(id: string): void {
    this.watchlistService.toggle(id);
  }

  openTrade(instrument: MarketInstrument): void {
    this.tradeService.openTradeDrawer(instrument);
  }
}
