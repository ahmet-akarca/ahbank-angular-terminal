import { HttpClient } from '@angular/common/http';
import { Injectable, OnDestroy, inject } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  Subject,
  catchError,
  combineLatest,
  forkJoin,
  interval,
  map,
  of,
  takeUntil,
} from 'rxjs';
import {
  ExchangeSession,
  FeedStatus,
  MarketCategory,
  MarketInstrument,
} from '../models/market.model';

export interface FrankfurterResponse {
  readonly base: string;
  readonly date: string;
  readonly rates: Record<string, number>;
}

export interface CoinGeckoResponse {
  readonly 'pax-gold'?: { usd: number; try: number; usd_24h_change?: number };
  readonly bitcoin?: { usd: number; try: number; usd_24h_change?: number };
  readonly ethereum?: { usd: number; try: number; usd_24h_change?: number };
}

export interface BinanceTickerPayload {
  readonly stream: string;
  readonly data: {
    readonly s: string; // Symbol, e.g. USDTTRY
    readonly c: string; // Last price
    readonly b?: string; // Best bid
    readonly a?: string; // Best ask
    readonly P: string; // 24h price change percent
  };
}

const TROY_OUNCE_IN_GRAMS = 31.1034768;
const BINANCE_WS_URL =
  'wss://stream.binance.com:9443/stream?streams=usdttry@ticker/eurusdt@ticker/gbpusdt@ticker/paxgusdt@ticker/btcusdt@ticker/btctry@ticker/ethusdt@ticker';

@Injectable({ providedIn: 'root' })
export class MarketDataService implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly destroy$ = new Subject<void>();
  private ws: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly instrumentsSubject = new BehaviorSubject<MarketInstrument[]>([]);
  private readonly exchangesSubject = new BehaviorSubject<ExchangeSession[]>(
    this.computeExchangeSessions(new Date()),
  );
  private readonly searchQuerySubject = new BehaviorSubject<string>('');
  private readonly isLiveSubject = new BehaviorSubject<boolean>(true);
  private readonly feedStatusSubject = new BehaviorSubject<FeedStatus>('loading');
  private readonly lastUpdatedSubject = new BehaviorSubject<string>('');

  readonly instruments$ = this.instrumentsSubject.asObservable();
  readonly exchanges$ = this.exchangesSubject.asObservable();
  readonly searchQuery$ = this.searchQuerySubject.asObservable();
  readonly isLive$ = this.isLiveSubject.asObservable();
  readonly feedStatus$ = this.feedStatusSubject.asObservable();
  readonly lastUpdated$ = this.lastUpdatedSubject.asObservable();

  constructor() {
    this.loadInitialSnapshot();
    this.connectWebSocket();

    interval(60_000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.exchangesSubject.next(this.computeExchangeSessions(new Date()));
      });
  }

  loadInitialSnapshot(): void {
    this.feedStatusSubject.next('loading');

    const fx$ = this.http
      .get<FrankfurterResponse>(
        'https://api.frankfurter.app/latest?from=USD&to=TRY,EUR,GBP,CHF,JPY,CAD,AUD',
      )
      .pipe(catchError(() => of(null)));

    const cryptoGold$ = this.http
      .get<CoinGeckoResponse>(
        'https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,bitcoin,ethereum&vs_currencies=usd,try&include_24hr_change=true',
      )
      .pipe(catchError(() => of(null)));

    forkJoin([fx$, cryptoGold$])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([fx, cg]) => {
        const items: MarketInstrument[] = [];
        const now = new Date().toTimeString().slice(0, 8);

        if (fx?.rates) {
          items.push(...this.mapFrankfurterRates(fx, now));
        }
        if (cg) {
          items.push(...this.mapCoinGeckoRates(cg, now));
        }

        if (items.length > 0) {
          this.instrumentsSubject.next(items);
          this.feedStatusSubject.next('live');
          this.lastUpdatedSubject.next(now);
        } else if (this.instrumentsSubject.value.length === 0) {
          this.feedStatusSubject.next('error');
        }
      });
  }

  /**
   * Applies an incoming real-time Binance ticker message directly to the
   * reactive instruments stream without requiring manual refreshes.
   */
  handleWebSocketMessage(payload: BinanceTickerPayload): void {
    if (!this.isLiveSubject.value || !payload?.data?.s) {
      return;
    }

    const symbol = payload.data.s;
    const price = Number(payload.data.c);
    const bid = Number(payload.data.b ?? payload.data.c);
    const ask = Number(payload.data.a ?? payload.data.c);
    const changePct = Number(Number(payload.data.P).toFixed(2));

    if (!Number.isFinite(price) || price <= 0) {
      return;
    }

    const now = new Date().toTimeString().slice(0, 8);
    const current = [...this.instrumentsSubject.value];

    const upsert = (
      id: string,
      displaySymbol: string,
      name: string,
      category: MarketCategory,
      b: number,
      a: number,
      chg: number,
    ) => {
      const idx = current.findIndex((i) => i.id === id);
      const next: MarketInstrument = {
        id,
        symbol: displaySymbol,
        name,
        category,
        bid: b,
        ask: a,
        changePct: chg,
        source: 'Binance WS',
        updatedAt: now,
      };
      if (idx >= 0) {
        current[idx] = next;
      } else {
        current.push(next);
      }
    };

    if (symbol === 'USDTTRY') {
      upsert('usdtry', 'USD/TRY', 'US Dollar / Turkish Lira', 'fx-try', bid, ask, changePct);
      const eurUsd = current.find((i) => i.id === 'eurusd');
      if (eurUsd) {
        upsert(
          'eurtry',
          'EUR/TRY',
          'Euro / Turkish Lira',
          'fx-try',
          Number((bid * eurUsd.bid).toFixed(4)),
          Number((ask * eurUsd.ask).toFixed(4)),
          changePct,
        );
      }
      const xauUsd = current.find((i) => i.id === 'xauusd');
      if (xauUsd) {
        const gramBid = Number(((xauUsd.bid * bid) / TROY_OUNCE_IN_GRAMS).toFixed(2));
        const gramAsk = Number(((xauUsd.ask * ask) / TROY_OUNCE_IN_GRAMS).toFixed(2));
        upsert(
          'gldgr',
          'GLDGR',
          'Gram Gold / TRY',
          'precious-metals',
          gramBid,
          gramAsk,
          xauUsd.changePct,
        );
      }
    } else if (symbol === 'EURUSDT') {
      upsert('eurusd', 'EUR/USD', 'Euro / US Dollar', 'fx-major', bid, ask, changePct);
    } else if (symbol === 'GBPUSDT') {
      upsert('gbpusd', 'GBP/USD', 'British Pound / US Dollar', 'fx-major', bid, ask, changePct);
    } else if (symbol === 'PAXGUSDT') {
      upsert(
        'xauusd',
        'XAU/USD',
        'Gold Spot (PAX Gold Oz)',
        'precious-metals',
        bid,
        ask,
        changePct,
      );
      const usdTry = current.find((i) => i.id === 'usdtry');
      if (usdTry) {
        const gramBid = Number(((bid * usdTry.bid) / TROY_OUNCE_IN_GRAMS).toFixed(2));
        const gramAsk = Number(((ask * usdTry.ask) / TROY_OUNCE_IN_GRAMS).toFixed(2));
        upsert('gldgr', 'GLDGR', 'Gram Gold / TRY', 'precious-metals', gramBid, gramAsk, changePct);
      }
    } else if (symbol === 'BTCUSDT') {
      upsert('btcusd', 'BTC/USD', 'Bitcoin / US Dollar', 'crypto', bid, ask, changePct);
    } else if (symbol === 'BTCTRY') {
      upsert('btctry', 'BTC/TRY', 'Bitcoin / Turkish Lira', 'crypto', bid, ask, changePct);
    } else if (symbol === 'ETHUSDT') {
      upsert('ethusd', 'ETH/USD', 'Ethereum / US Dollar', 'crypto', bid, ask, changePct);
    }

    this.instrumentsSubject.next(current);
    this.feedStatusSubject.next('live');
    this.lastUpdatedSubject.next(now);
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

  getByIds$(ids$: Observable<string[]>): Observable<MarketInstrument[]> {
    return combineLatest([this.instruments$, ids$]).pipe(
      map(([items, ids]) => items.filter((item) => ids.includes(item.id))),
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

  computeExchangeSessions(now: Date): ExchangeSession[] {
    const utcDay = now.getUTCDay();
    const isWeekday = utcDay >= 1 && utcDay <= 5;
    const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();

    const isOpen = (startUtcMin: number, endUtcMin: number): 'open' | 'closed' =>
      isWeekday && utcMinutes >= startUtcMin && utcMinutes < endUtcMin ? 'open' : 'closed';

    return [
      {
        id: 'bist',
        name: 'Borsa Istanbul',
        code: 'BIST',
        city: 'Istanbul',
        status: isOpen(6 * 60 + 40, 15 * 60 + 10),
        hours: '09:40 - 18:10 TRT',
      },
      {
        id: 'lse',
        name: 'London Stock Exchange',
        code: 'LSE',
        city: 'London',
        status: isOpen(8 * 60, 16 * 60 + 30),
        hours: '08:00 - 16:30 UTC',
      },
      {
        id: 'xetra',
        name: 'Frankfurt Xetra',
        code: 'XETR',
        city: 'Frankfurt',
        status: isOpen(8 * 60, 16 * 60 + 30),
        hours: '09:00 - 17:30 CET',
      },
      {
        id: 'nyse',
        name: 'New York Stock Exchange',
        code: 'NYSE',
        city: 'New York',
        status: isOpen(14 * 60 + 30, 21 * 60),
        hours: '09:30 - 16:00 EST',
      },
      {
        id: 'tse',
        name: 'Tokyo Stock Exchange',
        code: 'TSE',
        city: 'Tokyo',
        status: isOpen(0, 6 * 60),
        hours: '09:00 - 15:00 JST',
      },
    ];
  }

  private connectWebSocket(): void {
    if (typeof WebSocket === 'undefined') {
      return;
    }
    try {
      this.ws = new WebSocket(BINANCE_WS_URL);
      this.ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data as string) as BinanceTickerPayload;
          this.handleWebSocketMessage(parsed);
        } catch {
          // Ignore malformed frames
        }
      };
      this.ws.onclose = () => {
        if (!this.destroy$.closed) {
          this.reconnectTimer = setTimeout(() => this.connectWebSocket(), 3000);
        }
      };
    } catch {
      // Ignore WebSocket errors in restricted/test environments
    }
  }

  private mapFrankfurterRates(fx: FrankfurterResponse, now: string): MarketInstrument[] {
    const r = fx.rates;
    const tryRate = r['TRY'];
    const eurRate = r['EUR'];
    const gbpRate = r['GBP'];
    const chfRate = r['CHF'];
    const jpyRate = r['JPY'];
    const cadRate = r['CAD'];
    const audRate = r['AUD'];

    const list: MarketInstrument[] = [];
    const spread = (val: number, bps = 0.001) => Number((val * (1 + bps)).toFixed(4));

    if (tryRate) {
      list.push({
        id: 'usdtry',
        symbol: 'USD/TRY',
        name: 'US Dollar / Turkish Lira',
        category: 'fx-try',
        bid: tryRate,
        ask: spread(tryRate),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
      if (eurRate) {
        const eurTry = Number((tryRate / eurRate).toFixed(4));
        list.push({
          id: 'eurtry',
          symbol: 'EUR/TRY',
          name: 'Euro / Turkish Lira',
          category: 'fx-try',
          bid: eurTry,
          ask: spread(eurTry),
          changePct: 0,
          source: 'Frankfurter',
          updatedAt: `${fx.date} ${now}`,
        });
      }
      if (gbpRate) {
        const gbpTry = Number((tryRate / gbpRate).toFixed(4));
        list.push({
          id: 'gbptry',
          symbol: 'GBP/TRY',
          name: 'British Pound / Turkish Lira',
          category: 'fx-try',
          bid: gbpTry,
          ask: spread(gbpTry),
          changePct: 0,
          source: 'Frankfurter',
          updatedAt: `${fx.date} ${now}`,
        });
      }
      if (chfRate) {
        const chfTry = Number((tryRate / chfRate).toFixed(4));
        list.push({
          id: 'chftry',
          symbol: 'CHF/TRY',
          name: 'Swiss Franc / Turkish Lira',
          category: 'fx-try',
          bid: chfTry,
          ask: spread(chfTry),
          changePct: 0,
          source: 'Frankfurter',
          updatedAt: `${fx.date} ${now}`,
        });
      }
    }

    if (eurRate) {
      const eurUsd = Number((1 / eurRate).toFixed(4));
      list.push({
        id: 'eurusd',
        symbol: 'EUR/USD',
        name: 'Euro / US Dollar',
        category: 'fx-major',
        bid: eurUsd,
        ask: spread(eurUsd, 0.0004),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
    }
    if (gbpRate) {
      const gbpUsd = Number((1 / gbpRate).toFixed(4));
      list.push({
        id: 'gbpusd',
        symbol: 'GBP/USD',
        name: 'British Pound / US Dollar',
        category: 'fx-major',
        bid: gbpUsd,
        ask: spread(gbpUsd, 0.0004),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
    }
    if (jpyRate) {
      list.push({
        id: 'usdjpy',
        symbol: 'USD/JPY',
        name: 'US Dollar / Japanese Yen',
        category: 'fx-major',
        bid: jpyRate,
        ask: spread(jpyRate, 0.0004),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
    }
    if (cadRate) {
      list.push({
        id: 'usdcad',
        symbol: 'USD/CAD',
        name: 'US Dollar / Canadian Dollar',
        category: 'fx-major',
        bid: cadRate,
        ask: spread(cadRate, 0.0004),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
    }
    if (audRate) {
      const audUsd = Number((1 / audRate).toFixed(4));
      list.push({
        id: 'audusd',
        symbol: 'AUD/USD',
        name: 'Australian Dollar / US Dollar',
        category: 'fx-major',
        bid: audUsd,
        ask: spread(audUsd, 0.0004),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
    }
    if (eurRate && gbpRate) {
      const eurGbp = Number((gbpRate / eurRate).toFixed(4));
      list.push({
        id: 'eurgbp',
        symbol: 'EUR/GBP',
        name: 'Euro / British Pound',
        category: 'fx-cross',
        bid: eurGbp,
        ask: spread(eurGbp, 0.0005),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
    }
    if (eurRate && jpyRate) {
      const eurJpy = Number((jpyRate / eurRate).toFixed(2));
      list.push({
        id: 'eurjpy',
        symbol: 'EUR/JPY',
        name: 'Euro / Japanese Yen',
        category: 'fx-cross',
        bid: eurJpy,
        ask: spread(eurJpy, 0.0005),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
    }
    if (chfRate && jpyRate) {
      const chfJpy = Number((jpyRate / chfRate).toFixed(2));
      list.push({
        id: 'chfjpy',
        symbol: 'CHF/JPY',
        name: 'Swiss Franc / Japanese Yen',
        category: 'fx-cross',
        bid: chfJpy,
        ask: spread(chfJpy, 0.0005),
        changePct: 0,
        source: 'Frankfurter',
        updatedAt: `${fx.date} ${now}`,
      });
    }

    return list;
  }

  private mapCoinGeckoRates(cg: CoinGeckoResponse, now: string): MarketInstrument[] {
    const list: MarketInstrument[] = [];

    const paxg = cg['pax-gold'];
    if (paxg) {
      const chg = Number((paxg.usd_24h_change ?? 0).toFixed(2));
      list.push({
        id: 'xauusd',
        symbol: 'XAU/USD',
        name: 'Gold Spot (PAX Gold Oz)',
        category: 'precious-metals',
        bid: paxg.usd,
        ask: Number((paxg.usd * 1.001).toFixed(2)),
        changePct: chg,
        source: 'CoinGecko',
        updatedAt: now,
      });
      const gramTry = Number((paxg.try / TROY_OUNCE_IN_GRAMS).toFixed(2));
      list.push({
        id: 'gldgr',
        symbol: 'GLDGR',
        name: 'Gram Gold / TRY',
        category: 'precious-metals',
        bid: gramTry,
        ask: Number((gramTry * 1.002).toFixed(2)),
        changePct: chg,
        source: 'CoinGecko',
        updatedAt: now,
      });
    }

    const btc = cg.bitcoin;
    if (btc) {
      list.push({
        id: 'btcusd',
        symbol: 'BTC/USD',
        name: 'Bitcoin / US Dollar',
        category: 'crypto',
        bid: btc.usd,
        ask: Number((btc.usd * 1.001).toFixed(2)),
        changePct: Number((btc.usd_24h_change ?? 0).toFixed(2)),
        source: 'CoinGecko',
        updatedAt: now,
      });
      list.push({
        id: 'btctry',
        symbol: 'BTC/TRY',
        name: 'Bitcoin / Turkish Lira',
        category: 'crypto',
        bid: btc.try,
        ask: Number((btc.try * 1.001).toFixed(2)),
        changePct: Number((btc.usd_24h_change ?? 0).toFixed(2)),
        source: 'CoinGecko',
        updatedAt: now,
      });
    }

    const eth = cg.ethereum;
    if (eth) {
      list.push({
        id: 'ethusd',
        symbol: 'ETH/USD',
        name: 'Ethereum / US Dollar',
        category: 'crypto',
        bid: eth.usd,
        ask: Number((eth.usd * 1.001).toFixed(2)),
        changePct: Number((eth.usd_24h_change ?? 0).toFixed(2)),
        source: 'CoinGecko',
        updatedAt: now,
      });
    }

    return list;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }
    this.ws?.close();
  }
}
