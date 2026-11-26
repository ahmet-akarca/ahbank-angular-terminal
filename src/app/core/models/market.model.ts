export type MarketCategory =
  | 'spot-fx'
  | 'spot-gold'
  | 'spot-parity'
  | 'spot-index'
  | 'free-fx'
  | 'free-gold'
  | 'commodity-metal'
  | 'commodity-energy'
  | 'commodity-agri'
  | 'bank-rates'
  | 'cb-fx';

export type PriceDirection = 'up' | 'down' | 'flat';

export interface MarketInstrument {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly category: MarketCategory;
  readonly bid: number;
  readonly ask: number;
  readonly changePct: number;
  readonly direction: PriceDirection;
  readonly updatedAt: string;
}

export interface EconomicEvent {
  readonly id: string;
  readonly country: string;
  readonly countryCode: string;
  readonly title: string;
  readonly impact: 1 | 2 | 3;
  readonly actual: string;
  readonly previous: string;
  readonly forecast: string;
  readonly time: string;
  readonly status: 'released' | 'upcoming';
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
  readonly queryParams?: Record<string, string>;
}
