import { Injectable } from '@angular/core';
import { BehaviorSubject, map } from 'rxjs';

const WATCHLIST_KEY = 'ahbank_watchlist';

@Injectable({ providedIn: 'root' })
export class WatchlistService {
  private readonly idsSubject = new BehaviorSubject<string[]>(this.loadInitial());
  readonly watchlistIds$ = this.idsSubject.asObservable();

  toggle(instrumentId: string): void {
    const current = this.idsSubject.value;
    const next = current.includes(instrumentId)
      ? current.filter((id) => id !== instrumentId)
      : [...current, instrumentId];
    this.idsSubject.next(next);
    this.save(next);
  }

  isWatched$(instrumentId: string) {
    return this.watchlistIds$.pipe(map((ids) => ids.includes(instrumentId)));
  }

  private loadInitial(): string[] {
    try {
      const raw = localStorage.getItem(WATCHLIST_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) ? parsed : ['usdtry', 'eurusd', 'gldgr'];
    } catch {
      return ['usdtry', 'eurusd', 'gldgr'];
    }
  }

  private save(ids: string[]): void {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(ids));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
}
