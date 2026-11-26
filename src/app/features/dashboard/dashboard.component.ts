import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MarketInstrument } from '../../core/models/market.model';
import { MarketDataService } from '../../core/services/market-data.service';
import { TradeService } from '../../core/services/trade.service';
import { WatchlistService } from '../../core/services/watchlist.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';
import { SparklineComponent } from '../../shared/sparkline/sparkline.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, SparklineComponent, TranslatePipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  private readonly marketService = inject(MarketDataService);
  private readonly tradeService = inject(TradeService);
  private readonly watchlistService = inject(WatchlistService);

  readonly ticker$ = this.marketService.getByCategories$(['fx-try', 'precious-metals', 'crypto']);
  readonly watchlist$ = this.marketService.getByIds$(this.watchlistService.watchlistIds$);
  readonly fxAndParities$ = this.marketService.getByCategories$(['fx-try', 'fx-major']);
  readonly metalsAndCrypto$ = this.marketService.getByCategories$(['precious-metals', 'crypto']);
  readonly exchanges$ = this.marketService.exchanges$;
  readonly assets$ = this.tradeService.assets$;
  readonly feedStatus$ = this.marketService.feedStatus$;
  readonly lastUpdated$ = this.marketService.lastUpdated$;

  openTrade(instrument: MarketInstrument): void {
    this.tradeService.openTradeDrawer(instrument);
  }

  toggleWatch(id: string): void {
    this.watchlistService.toggle(id);
  }
}
