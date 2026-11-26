export type MarketCategory = 'fx-try' | 'fx-major' | 'fx-cross' | 'precious-metals' | 'crypto';

export type FeedStatus = 'loading' | 'live' | 'error';

export interface MarketInstrument {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly category: MarketCategory;
  readonly bid: number;
  readonly ask: number;
  readonly changePct: number;
  readonly source: 'Frankfurter' | 'CoinGecko' | 'Binance WS';
  readonly updatedAt: string;
}

export interface ExchangeSession {
  readonly id: string;
  readonly name: string;
  readonly code: string;
  readonly city: string;
  readonly status: 'open' | 'closed';
  readonly hours: string;
}

export interface TradeTransaction {
  readonly id: string;
  readonly symbol: string;
  readonly side: 'BUY' | 'SELL';
  readonly amount: number;
  readonly rate: number;
  readonly total: number;
  readonly account: string;
  readonly timestamp: string;
}

export interface PortfolioAsset {
  readonly symbol: string;
  readonly name: string;
  readonly balance: number;
  readonly avgCost: number;
}

export interface NavSection {
  readonly title: string;
  readonly items: readonly NavItem[];
}

export interface NavItem {
  readonly label: string;
  readonly route: string;
}
