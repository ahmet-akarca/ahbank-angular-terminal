import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MarketInstrument } from '../../core/models/market.model';
import { TradeService } from '../../core/services/trade.service';
import { TranslatePipe } from '../pipes/translate.pipe';

@Component({
  selector: 'app-trade-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './trade-drawer.component.html',
  styleUrl: './trade-drawer.component.scss',
})
export class TradeDrawerComponent {
  private readonly tradeService = inject(TradeService);

  readonly isOpen$ = this.tradeService.isDrawerOpen$;
  readonly instrument$ = this.tradeService.selectedInstrument$;
  readonly assets$ = this.tradeService.assets$;

  side: 'BUY' | 'SELL' = 'BUY';
  amount = 100;
  selectedAccount = 'TRY Main Account';
  confirmationMessage = '';

  getTotal(instrument: MarketInstrument): number {
    const rate = this.side === 'BUY' ? instrument.ask : instrument.bid;
    return this.tradeService.calculateTotal(Number(this.amount), rate);
  }

  submitOrder(instrument: MarketInstrument): void {
    const tx = this.tradeService.executeOrder(
      instrument,
      this.side,
      Number(this.amount),
      this.selectedAccount,
    );
    if (tx) {
      this.confirmationMessage = `${tx.side} ${tx.amount} ${tx.symbol} @ ${tx.rate} executed (${tx.total.toLocaleString()} TRY)`;
      setTimeout(() => {
        this.confirmationMessage = '';
      }, 3500);
    }
  }

  close(): void {
    this.confirmationMessage = '';
    this.tradeService.closeTradeDrawer();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }
}
