import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BehaviorSubject, Observable, combineLatest, map, switchMap } from 'rxjs';
import { MarketCategory, MarketInstrument } from '../../core/models/market.model';
import { MarketDataService } from '../../core/services/market-data.service';
import { TradeService } from '../../core/services/trade.service';
import { WatchlistService } from '../../core/services/watchlist.service';

interface CategoryTab {
  readonly id: MarketCategory;
  readonly label: string;
}

type SortKey = 'symbol' | 'bid' | 'changePct';

@Component({
  selector: 'app-markets',
  standalone: true,
  imports: [CommonModule, RouterLink],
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
    { id: 'fx-try', label: 'TRY Pairs' },
    { id: 'fx-major', label: 'Major Pairs' },
    { id: 'fx-cross', label: 'Cross Parities' },
    { id: 'precious-metals', label: 'Gold (XAU & Gram)' },
    { id: 'crypto', label: 'Crypto (BTC & ETH)' },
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
