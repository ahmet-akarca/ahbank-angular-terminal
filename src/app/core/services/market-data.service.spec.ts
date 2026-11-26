import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { MarketDataService } from './market-data.service';

describe('MarketDataService', () => {
  let service: MarketDataService;
  let httpMock: HttpTestingController;

  const flushInitialRequests = () => {
    const fxReq = httpMock.expectOne(
      'https://api.frankfurter.app/latest?from=USD&to=TRY,EUR,GBP,CHF,JPY,CAD,AUD',
    );
    fxReq.flush({
      base: 'USD',
      date: '2026-11-26',
      rates: { TRY: 35.0, EUR: 0.95, GBP: 0.79, CHF: 0.88, JPY: 154.0, CAD: 1.4, AUD: 1.53 },
    });

    const cgReq = httpMock.expectOne(
      'https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,bitcoin,ethereum&vs_currencies=usd,try&include_24hr_change=true',
    );
    cgReq.flush({
      'pax-gold': { usd: 2650, try: 92750, usd_24h_change: 0.45 },
      bitcoin: { usd: 95000, try: 3325000, usd_24h_change: 1.2 },
      ethereum: { usd: 3400, try: 119000, usd_24h_change: -0.5 },
    });
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MarketDataService);
    httpMock = TestBed.inject(HttpTestingController);
    flushInitialRequests();
  });

  afterEach(() => {
    httpMock.verify();
    service.ngOnDestroy();
  });

  it('should populate real FX, Gold, and Crypto instruments from APIs', async () => {
    const status = await firstValueFrom(service.feedStatus$);
    expect(status).toBe('live');

    const tryPairs = await firstValueFrom(service.getByCategories$(['fx-try']));
    expect(tryPairs.some((i) => i.symbol === 'USD/TRY' && i.bid === 35)).toBe(true);

    const metals = await firstValueFrom(service.getByCategories$(['precious-metals']));
    expect(metals.some((i) => i.symbol === 'XAU/USD' && i.bid === 2650)).toBe(true);
    expect(metals.some((i) => i.symbol === 'GLDGR')).toBe(true);
  });

  it('should filter instruments reactively when search query changes', async () => {
    service.setSearchQuery('bitcoin');
    const all = await firstValueFrom(service.getAllFiltered$());
    expect(all.length).toBe(2);
    expect(all[0].symbol).toBe('BTC/USD');
  });

  it('should compute real exchange open/closed state from UTC time', () => {
    // Thursday 10:00 UTC -> BIST, LSE, XETRA open; NYSE (14:30 UTC), TSE (00:00-06:00 UTC) closed
    const thuMorning = new Date(Date.UTC(2026, 10, 26, 10, 0, 0));
    const sessions = service.computeExchangeSessions(thuMorning);
    expect(sessions.find((s) => s.id === 'bist')?.status).toBe('open');
    expect(sessions.find((s) => s.id === 'nyse')?.status).toBe('closed');

    // Saturday -> all closed
    const sat = new Date(Date.UTC(2026, 10, 28, 10, 0, 0));
    const satSessions = service.computeExchangeSessions(sat);
    expect(satSessions.every((s) => s.status === 'closed')).toBe(true);
  });

  it('should update prices in real time from WebSocket ticker payloads', async () => {
    service.handleWebSocketMessage({
      stream: 'usdttry@ticker',
      data: { s: 'USDTTRY', c: '35.2500', b: '35.2400', a: '35.2600', P: '0.42' },
    });

    const tryPairs = await firstValueFrom(service.getByCategories$(['fx-try']));
    const usdTry = tryPairs.find((i) => i.id === 'usdtry');
    expect(usdTry?.bid).toBe(35.24);
    expect(usdTry?.source).toBe('Binance WS');
  });
});
