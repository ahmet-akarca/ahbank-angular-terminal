import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MarketDataService } from '../../core/services/market-data.service';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="calendar-page">
      <header class="page-head">
        <div>
          <h1>Global Stock Exchange Sessions</h1>
          <p>
            Real-time open/closed status calculated from current UTC time and official trading
            hours.
          </p>
        </div>
      </header>

      <article class="card">
        <ul class="sessions">
          @for (ex of exchanges$ | async; track ex.id) {
            <li>
              <div>
                <strong>{{ ex.code }}</strong> — {{ ex.name }}
                <div class="sub">{{ ex.city }} • {{ ex.hours }}</div>
              </div>
              <span
                class="pill"
                [class.badge-up]="ex.status === 'open'"
                [class.badge-down]="ex.status === 'closed'"
              >
                {{ ex.status | uppercase }}
              </span>
            </li>
          }
        </ul>
      </article>
    </section>
  `,
  styles: [
    `
      .calendar-page {
        display: flex;
        flex-direction: column;
        gap: 1rem;
        max-width: 780px;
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
      .card {
        background: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        border-radius: 10px;
        padding: 1.25rem;
      }
      .sessions {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.85rem;
        li {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 0.75rem;
          border-bottom: 1px solid var(--border-subtle);
        }
      }
      .sub {
        color: var(--text-secondary);
        font-size: 0.8rem;
        margin-top: 0.15rem;
      }
      .pill {
        padding: 0.18rem 0.55rem;
        border-radius: 999px;
        font-size: 0.76rem;
        font-weight: 600;
      }
    `,
  ],
})
export class CalendarComponent {
  private readonly marketService = inject(MarketDataService);
  readonly exchanges$ = this.marketService.exchanges$;
}
