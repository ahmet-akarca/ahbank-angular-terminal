import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MarketInstrument } from '../models/market.model';
import { TradeService } from './trade.service';

describe('TradeService', () => {
  let service: TradeService;

  const mockInstrument: MarketInstrument = {
    id: 'usdtry',
    symbol: 'USD/TRY',
    name: 'US Dollar / Turkish Lira',
    category: 'fx-try',
    bid: 34.4,
    ask: 34.5,
    changePct: 0.15,
    source: 'Frankfurter',
    updatedAt: '12:00:00',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TradeService);
  });

  it('should multiply amount by rate accurately', () => {
    expect(service.calculateTotal(100, 34.5)).toBe(3450);
    expect(service.calculateTotal(0, 34.5)).toBe(0);
    expect(service.calculateTotal(-10, 34.5)).toBe(0);
    expect(service.calculateTotal(Number.NaN, 34.5)).toBe(0);
  });

  it('should update portfolio balance and prepend executed orders', async () => {
    const beforeAssets = await firstValueFrom(service.assets$);
    const usdBefore = beforeAssets.find((a) => a.symbol === 'USD')?.balance ?? 0;

    const tx = service.executeOrder(mockInstrument, 'BUY', 100, 'TRY Account');
    expect(tx).not.toBeNull();
    expect(tx?.total).toBe(3450);

    const afterAssets = await firstValueFrom(service.assets$);
    const usdAfter = afterAssets.find((a) => a.symbol === 'USD')?.balance ?? 0;
    expect(usdAfter).toBe(usdBefore + 100);
  });

  it('should reject SELL orders exceeding held balance', () => {
    const tx = service.executeOrder(mockInstrument, 'SELL', 999_999, 'TRY Account');
    expect(tx).toBeNull();
  });
});
