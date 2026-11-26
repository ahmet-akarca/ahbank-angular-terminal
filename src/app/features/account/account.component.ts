import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TradeService } from '../../core/services/trade.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <section class="account-page">
      <header class="page-head">
        <h1>{{ 'ACC.TITLE' | translate }}</h1>
        <p>{{ 'ACC.SUB' | translate }}</p>
      </header>

      <div class="grid">
        <article class="card">
          <h2>{{ 'ACC.BALANCES' | translate }}</h2>
          <table>
            <thead>
              <tr>
                <th>{{ 'ACC.ASSET' | translate }}</th>
                <th>{{ 'ACC.NAME' | translate }}</th>
                <th class="num">{{ 'ACC.BALANCE' | translate }}</th>
                <th class="num">{{ 'ACC.AVG_COST' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (asset of assets$ | async; track asset.symbol) {
                <tr>
                  <td>
                    <strong>{{ asset.symbol }}</strong>
                  </td>
                  <td class="muted">{{ asset.name }}</td>
                  <td class="num mono">{{ asset.balance | number: '1.2-2' }}</td>
                  <td class="num mono">{{ asset.avgCost | number: '1.2-4' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </article>

        <article class="card">
          <h2>Recent Transactions</h2>
          <table>
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Side</th>
                <th class="num">Qty</th>
                <th class="num">Rate</th>
                <th class="num">Total</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              @for (tx of transactions$ | async; track tx.id) {
                <tr>
                  <td>
                    <strong>{{ tx.symbol }}</strong>
                  </td>
                  <td>
                    <span
                      class="pill"
                      [class.badge-up]="tx.side === 'BUY'"
                      [class.badge-down]="tx.side === 'SELL'"
                    >
                      {{ tx.side }}
                    </span>
                  </td>
                  <td class="num mono">{{ tx.amount | number: '1.2-2' }}</td>
                  <td class="num mono">{{ tx.rate | number: '1.2-4' }}</td>
                  <td class="num mono">{{ tx.total | number: '1.2-2' }}</td>
                  <td class="mono muted">{{ tx.timestamp }}</td>
                </tr>
              }
            </tbody>
          </table>
        </article>
      </div>
    </section>
  `,
  styles: [
    `
      .account-page {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }
      .page-head {
        h1 {
          margin: 0;
          font-size: 1.4rem;
        }
        p {
          margin: 0.25rem 0 0;
          color: var(--text-secondary);
          font-size: 0.88rem;
        }
      }
      .grid {
        display: grid;
        grid-template-columns: 1fr 1.4fr;
        gap: 1rem;
        @media (max-width: 960px) {
          grid-template-columns: 1fr;
        }
      }
      .card {
        background: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        border-radius: 10px;
        padding: 1rem 1.15rem;
        overflow-x: auto;
        h2 {
          margin: 0 0 0.75rem;
          font-size: 1rem;
        }
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.85rem;
        th {
          text-align: left;
          color: var(--text-muted);
          padding: 0.5rem;
          border-bottom: 1px solid var(--border-subtle);
        }
        td {
          padding: 0.6rem 0.5rem;
          border-bottom: 1px solid var(--border-subtle);
        }
        .num {
          text-align: right;
        }
      }
      .muted {
        color: var(--text-secondary);
      }
      .pill {
        padding: 0.15rem 0.45rem;
        border-radius: 999px;
        font-size: 0.74rem;
        font-weight: 600;
      }
    `,
  ],
})
export class AccountComponent {
  private readonly tradeService = inject(TradeService);
  readonly assets$ = this.tradeService.assets$;
  readonly transactions$ = this.tradeService.transactions$;
}
