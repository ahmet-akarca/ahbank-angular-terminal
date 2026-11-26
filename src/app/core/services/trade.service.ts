import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  MarketInstrument,
  PortfolioAsset,
  TradeTransaction,
} from '../models/market.model';

const INITIAL_ASSETS: PortfolioAsset[] = [
  { symbol: 'TRY', name: 'Turkish Lira', balance: 250000, avgCost: 1 },
  { symbol: 'USD', name: 'US Dollar', balance: 4200, avgCost: 33.85 },
  { symbol: 'EUR', name: 'Euro', balance: 1850, avgCost: 36.10 },
  { symbol: 'GLDGR', name: 'Gram Gold', balance: 42.5, avgCost: 2840.00 },
];

const INITIAL_TRANSACTIONS: TradeTransaction[] = [
  {
    id: 'tx-1001',
    symbol: 'USD/TRY',
    side: 'BUY',
    amount: 1000,
    rate: 34.45,
    total: 34450,
    account: 'TRY Main Account',
    timestamp: '2026-11-26 14:22:10',
  },
  {
    id: 'tx-1002',
    symbol: 'GLDGR',
    side: 'BUY',
    amount: 10,
    rate: 2940.5,
    total: 29405,
    account: 'TRY Main Account',
    timestamp: '2026-11-26 11:08:45',
  },
];

@Injectable({ providedIn: 'root' })
export class TradeService {
  private readonly selectedInstrumentSubject = new BehaviorSubject<MarketInstrument | null>(null);
  private readonly isDrawerOpenSubject = new BehaviorSubject<boolean>(false);
  private readonly assetsSubject = new BehaviorSubject<PortfolioAsset[]>(INITIAL_ASSETS);
  private readonly transactionsSubject = new BehaviorSubject<TradeTransaction[]>(INITIAL_TRANSACTIONS);

  readonly selectedInstrument$ = this.selectedInstrumentSubject.asObservable();
  readonly isDrawerOpen$ = this.isDrawerOpenSubject.asObservable();
  readonly assets$ = this.assetsSubject.asObservable();
  readonly transactions$ = this.transactionsSubject.asObservable();

  openTradeDrawer(instrument: MarketInstrument): void {
    this.selectedInstrumentSubject.next(instrument);
    this.isDrawerOpenSubject.next(true);
  }

  closeTradeDrawer(): void {
    this.isDrawerOpenSubject.next(false);
  }

  /**
   * Computes total order value with finite-number validation.
   * Replaces legacy additive bug (`input + rate`) with proper multiplication.
   */
  calculateTotal(amount: number, rate: number): number {
    if (!Number.isFinite(amount) || !Number.isFinite(rate) || amount <= 0 || rate <= 0) {
      return 0;
    }
    return Number((amount * rate).toFixed(2));
  }

  executeOrder(
    instrument: MarketInstrument,
    side: 'BUY' | 'SELL',
    amount: number,
    account: string,
  ): TradeTransaction | null {
    const rate = side === 'BUY' ? instrument.ask : instrument.bid;
    const total = this.calculateTotal(amount, rate);
    if (total <= 0) {
      return null;
    }

    const tx: TradeTransaction = {
      id: `tx-${Date.now()}`,
      symbol: instrument.symbol,
      side,
      amount,
      rate,
      total,
      account,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };

    this.transactionsSubject.next([tx, ...this.transactionsSubject.value]);
    return tx;
  }
}
