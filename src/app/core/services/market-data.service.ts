import { Injectable, OnDestroy } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  Subject,
  combineLatest,
  interval,
  map,
  takeUntil,
} from 'rxjs';
import {
  EconomicEvent,
  ExchangeSession,
  MarketCategory,
  MarketInstrument,
  PriceDirection,
} from '../models/market.model';

const INITIAL_INSTRUMENTS: MarketInstrument[] = [
  { id: 'usdtry', symbol: 'USD/TRY', name: 'US Dollar / Turkish Lira', category: 'spot-fx', bid: 34.4820, ask: 34.5110, changePct: 0.18, direction: 'up', updatedAt: '17:40:12' },
  { id: 'eurtry', symbol: 'EUR/TRY', name: 'Euro / Turkish Lira', category: 'spot-fx', bid: 36.4150, ask: 36.4580, changePct: -0.12, direction: 'down', updatedAt: '17:40:12' },
  { id: 'gbptry', symbol: 'GBP/TRY', name: 'British Pound / Turkish Lira', category: 'spot-fx', bid: 43.6920, ask: 43.7510, changePct: 0.24, direction: 'up', updatedAt: '17:40:12' },
  { id: 'chftry', symbol: 'CHF/TRY', name: 'Swiss Franc / Turkish Lira', category: 'spot-fx', bid: 38.9410, ask: 39.0020, changePct: 0.05, direction: 'up', updatedAt: '17:40:12' },
  { id: 'eurusd', symbol: 'EUR/USD', name: 'Euro / US Dollar', category: 'spot-parity', bid: 1.0558, ask: 1.0562, changePct: -0.21, direction: 'down', updatedAt: '17:40:12' },
  { id: 'gbpusd', symbol: 'GBP/USD', name: 'British Pound / US Dollar', category: 'spot-parity', bid: 1.2671, ask: 1.2676, changePct: 0.09, direction: 'up', updatedAt: '17:40:12' },
  { id: 'usdjpy', symbol: 'USD/JPY', name: 'US Dollar / Japanese Yen', category: 'spot-parity', bid: 154.32, ask: 154.36, changePct: 0.34, direction: 'up', updatedAt: '17:40:12' },
  { id: 'gldgr', symbol: 'GLDGR', name: 'Gram Gold / TRY', category: 'spot-gold', bid: 2948.40, ask: 2954.10, changePct: 0.62, direction: 'up', updatedAt: '17:40:12' },
  { id: 'xauusd', symbol: 'XAU/USD', name: 'Gold Spot / USD (Oz)', category: 'spot-gold', bid: 2658.75, ask: 2659.90, changePct: 0.45, direction: 'up', updatedAt: '17:40:12' },
  { id: 'xagusd', symbol: 'XAG/USD', name: 'Silver Spot / USD (Oz)', category: 'spot-gold', bid: 30.84, ask: 30.89, changePct: -0.38, direction: 'down', updatedAt: '17:40:12' },
  { id: 'xaggr', symbol: 'XAG/GR', name: 'Gram Silver / TRY', category: 'spot-gold', bid: 34.18, ask: 34.29, changePct: -0.22, direction: 'down', updatedAt: '17:40:12' },
  { id: 'dxy', symbol: 'DXY', name: 'US Dollar Index', category: 'spot-index', bid: 106.42, ask: 106.45, changePct: 0.29, direction: 'up', updatedAt: '17:40:12' },
  { id: 'bist100', symbol: 'XU100', name: 'BIST 100 Index', category: 'spot-index', bid: 9642.50, ask: 9645.10, changePct: 1.14, direction: 'up', updatedAt: '17:40:12' },
  { id: 'sp500', symbol: 'SPX', name: 'S&P 500 Index', category: 'spot-index', bid: 5984.20, ask: 5985.00, changePct: 0.41, direction: 'up', updatedAt: '17:40:12' },
  { id: 'brent', symbol: 'BRENT', name: 'Brent Crude Oil', category: 'commodity-energy', bid: 73.42, ask: 73.48, changePct: -0.84, direction: 'down', updatedAt: '17:40:12' },
  { id: 'wti', symbol: 'WTI', name: 'WTI Crude Oil', category: 'commodity-energy', bid: 69.58, ask: 69.64, changePct: -0.71, direction: 'down', updatedAt: '17:40:12' },
  { id: 'natgas', symbol: 'NGAS', name: 'Natural Gas', category: 'commodity-energy', bid: 3.18, ask: 3.20, changePct: 1.45, direction: 'up', updatedAt: '17:40:12' },
  { id: 'copper', symbol: 'HG', name: 'Copper Futures', category: 'commodity-metal', bid: 4.12, ask: 4.14, changePct: 0.31, direction: 'up', updatedAt: '17:40:12' },
  { id: 'platinum', symbol: 'XPT/USD', name: 'Platinum Spot', category: 'commodity-metal', bid: 942.50, ask: 944.00, changePct: -0.19, direction: 'down', updatedAt: '17:40:12' },
  { id: 'wheat', symbol: 'ZW', name: 'Wheat Futures', category: 'commodity-agri', bid: 554.25, ask: 555.00, changePct: 0.52, direction: 'up', updatedAt: '17:40:12' },
  { id: 'free-usd', symbol: 'USD/TRY (Free)', name: 'Grand Bazaar USD', category: 'free-fx', bid: 34.5100, ask: 34.5900, changePct: 0.21, direction: 'up', updatedAt: '17:40:12' },
  { id: 'free-eur', symbol: 'EUR/TRY (Free)', name: 'Grand Bazaar EUR', category: 'free-fx', bid: 36.4400, ask: 36.5500, changePct: -0.09, direction: 'down', updatedAt: '17:40:12' },
  { id: 'ceyrek', symbol: 'CEYREK', name: 'Quarter Gold Coin', category: 'free-gold', bid: 4820.00, ask: 4915.00, changePct: 0.58, direction: 'up', updatedAt: '17:40:12' },
  { id: 'cb-usd', symbol: 'TCMB USD', name: 'CBRT Indicative USD/TRY', category: 'cb-fx', bid: 34.4512, ask: 34.5133, changePct: 0.11, direction: 'up', updatedAt: '15:30:00' },
  { id: 'bank-usd', symbol: 'BANK USD', name: 'Average Bank Counter USD', category: 'bank-rates', bid: 34.1200, ask: 34.9800, changePct: 0.15, direction: 'up', updatedAt: '17:40:12' },
];

const INITIAL_EVENTS: EconomicEvent[] = [
  { id: 'ev1', country: 'United States', countryCode: 'US', title: 'Initial Jobless Claims', impact: 3, actual: '213K', previous: '219K', forecast: '220K', time: '16:30', status: 'released' },
  { id: 'ev2', country: 'Turkey', countryCode: 'TR', title: 'CBRT One-Week Repo Rate', impact: 3, actual: '50.00%', previous: '50.00%', forecast: '50.00%', time: '14:00', status: 'released' },
  { id: 'ev3', country: 'Eurozone', countryCode: 'EU', title: 'Consumer Confidence Flash', impact: 2, actual: '-13.7', previous: '-12.5', forecast: '-12.4', time: '18:00', status: 'released' },
  { id: 'ev4', country: 'United Kingdom', countryCode: 'GB', title: 'Retail Sales (MoM)', impact: 2, actual: '-', previous: '0.3%', forecast: '-0.3%', time: '10:00', status: 'upcoming' },
  { id: 'ev5', country: 'Germany', countryCode: 'DE', title: 'Manufacturing PMI Flash', impact: 3, actual: '-', previous: '43.0', forecast: '43.1', time: '11:30', status: 'upcoming' },
];

const INITIAL_EXCHANGES: ExchangeSession[] = [
  { id: 'bist', name: 'Borsa Istanbul', code: 'BIST', city: 'Istanbul', status: 'open', hours: '09:40 - 18:10 TRT' },
  { id: 'nyse', name: 'New York Stock Exchange', code: 'NYSE', city: 'New York', status: 'open', hours: '09:30 - 16:00 EST' },
  { id: 'lse', name: 'London Stock Exchange', code: 'LSE', city: 'London', status: 'closed', hours: '08:00 - 16:30 GMT' },
  { id: 'xetra', name: 'Frankfurt Xetra', code: 'XETR', city: 'Frankfurt', status: 'closed', hours: '09:00 - 17:30 CET' },
  { id: 'tse', name: 'Tokyo Stock Exchange', code: 'TSE', city: 'Tokyo', status: 'closed', hours: '09:00 - 15:00 JST' },
];

@Injectable({ providedIn: 'root' })
export class MarketDataService implements OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private readonly instrumentsSubject = new BehaviorSubject<MarketInstrument[]>(INITIAL_INSTRUMENTS);
  private readonly eventsSubject = new BehaviorSubject<EconomicEvent[]>(INITIAL_EVENTS);
  private readonly exchangesSubject = new BehaviorSubject<ExchangeSession[]>(INITIAL_EXCHANGES);
  private readonly searchQuerySubject = new BehaviorSubject<string>('');
  private readonly isLiveSubject = new BehaviorSubject<boolean>(true);

  readonly instruments$ = this.instrumentsSubject.asObservable();
  readonly events$ = this.eventsSubject.asObservable();
  readonly exchanges$ = this.exchangesSubject.asObservable();
  readonly searchQuery$ = this.searchQuerySubject.asObservable();
  readonly isLive$ = this.isLiveSubject.asObservable();

  constructor() {
    interval(2500)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.isLiveSubject.value) {
          this.simulateTick();
        }
      });
  }

  setSearchQuery(query: string): void {
    this.searchQuerySubject.next(query.trim().toLowerCase());
  }

  toggleLiveFeed(): void {
    this.isLiveSubject.next(!this.isLiveSubject.value);
  }

  getByCategories$(categories: readonly MarketCategory[]): Observable<MarketInstrument[]> {
    return combineLatest([this.instruments$, this.searchQuery$]).pipe(
      map(([items, query]) =>
        items.filter((item) => {
          const matchesCategory = categories.includes(item.category);
          const matchesQuery =
            !query ||
            item.symbol.toLowerCase().includes(query) ||
            item.name.toLowerCase().includes(query);
          return matchesCategory && matchesQuery;
        }),
      ),
    );
  }

  getAllFiltered$(): Observable<MarketInstrument[]> {
    return combineLatest([this.instruments$, this.searchQuery$]).pipe(
      map(([items, query]) =>
        !query
          ? items
          : items.filter(
              (item) =>
                item.symbol.toLowerCase().includes(query) ||
                item.name.toLowerCase().includes(query),
            ),
      ),
    );
  }

  simulateTick(): void {
    const now = new Date().toTimeString().slice(0, 8);
    const updated = this.instrumentsSubject.value.map((item) => {
      const deltaFactor = (Math.random() - 0.49) * 0.0018;
      const nextBid = Number((item.bid * (1 + deltaFactor)).toFixed(item.bid < 10 ? 4 : 2));
      const spread = item.ask - item.bid;
      const nextAsk = Number((nextBid + spread).toFixed(item.bid < 10 ? 4 : 2));
      const nextChange = Number((item.changePct + deltaFactor * 100).toFixed(2));
      const direction: PriceDirection =
        nextBid > item.bid ? 'up' : nextBid < item.bid ? 'down' : 'flat';

      return {
        ...item,
        bid: nextBid,
        ask: nextAsk,
        changePct: nextChange,
        direction,
        updatedAt: now,
      };
    });

    this.instrumentsSubject.next(updated);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
