import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { TradeService } from '../../core/services/trade.service';
import { DashboardComponent } from './dashboard.component';

describe('DashboardComponent', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
  });

  const flushApis = () => {
    httpMock
      .expectOne('https://api.frankfurter.app/latest?from=USD&to=TRY,EUR,GBP,CHF,JPY,CAD,AUD')
      .flush({ base: 'USD', date: '2026-11-26', rates: { TRY: 35.0, EUR: 0.95 } });
    httpMock
      .expectOne(
        'https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,bitcoin,ethereum&vs_currencies=usd,try&include_24hr_change=true',
      )
      .flush({ 'pax-gold': { usd: 2650, try: 92750, usd_24h_change: 0.4 } });
  };

  it('should render ticker strip, watchlist, and live panels', async () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    flushApis();
    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.ticker-card').length).toBeGreaterThan(0);
    expect(el.textContent).toContain('Spot FX & Major Pairs (ECB)');
    expect(el.textContent).toContain('My Watchlist');
    expect(el.textContent).toContain('Global Exchanges (Live UTC)');
  });

  it('should open trade drawer when clicking a ticker card', async () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const tradeService = TestBed.inject(TradeService);
    const spy = vi.spyOn(tradeService, 'openTradeDrawer');

    flushApis();
    fixture.detectChanges();
    await fixture.whenStable();

    const firstCard = fixture.nativeElement.querySelector('.ticker-card') as HTMLButtonElement;
    firstCard.click();
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
