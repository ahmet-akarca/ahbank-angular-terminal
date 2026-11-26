import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { MarketInstrument } from '../../core/models/market.model';
import { TradeService } from '../../core/services/trade.service';
import { TradeDrawerComponent } from './trade-drawer.component';

describe('TradeDrawerComponent', () => {
  const sampleInstrument: MarketInstrument = {
    id: 'usdtry',
    symbol: 'USD/TRY',
    name: 'US Dollar / Turkish Lira',
    category: 'fx-try',
    bid: 34.4,
    ask: 34.5,
    changePct: 0.2,
    source: 'Frankfurter',
    updatedAt: '12:00:00',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TradeDrawerComponent],
      providers: [provideRouter(routes), provideHttpClient()],
    }).compileComponents();
  });

  it('should render order ticket when trade drawer is opened', async () => {
    const fixture = TestBed.createComponent(TradeDrawerComponent);
    const tradeService = TestBed.inject(TradeService);

    tradeService.openTradeDrawer(sampleInstrument);
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.drawer')).toBeTruthy();
    expect(el.textContent).toContain('USD/TRY');
    expect(el.textContent).toContain('3,450.00');
  });
});
