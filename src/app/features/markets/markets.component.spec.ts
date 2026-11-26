import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { routes } from '../../app.routes';
import { MarketsComponent } from './markets.component';

describe('MarketsComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarketsComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('should render category tabs and live market table', async () => {
    const httpMock = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(MarketsComponent);

    httpMock
      .expectOne('https://api.frankfurter.app/latest?from=USD&to=TRY,EUR,GBP,CHF,JPY,CAD,AUD')
      .flush({ base: 'USD', date: '2026-11-26', rates: { TRY: 35.0, EUR: 0.95 } });
    httpMock
      .expectOne(
        'https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,bitcoin,ethereum&vs_currencies=usd,try&include_24hr_change=true',
      )
      .flush({ 'pax-gold': { usd: 2650, try: 92750, usd_24h_change: 0.4 } });

    fixture.detectChanges();
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.tab').length).toBe(5);
    expect(el.querySelectorAll('tbody tr').length).toBeGreaterThan(0);
  });
});
