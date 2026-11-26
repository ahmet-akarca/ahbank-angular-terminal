# AhBank Financial Markets Terminal

A modern, responsive financial markets terminal built with **Angular 22**, **TypeScript (strict mode)**, **Sass (SCSS)**, **RxJS**, and **Vitest**.

> Legacy static HTML/CSS/JS prototype files are preserved under [`legacy/`](./legacy) for reference.

## Key Features

- **Component-Based Architecture & Lazy Routing:** Standalone Angular components for Dashboard (`/`), Markets Explorer (`/markets/:category`), Economic Calendar & Global Exchanges (`/calendar`), Account & Portfolio (`/account`), and Corporate/Legal (`/legal/:section`).
- **Real-Time Market Feeds (RxJS + HttpClient):** `MarketDataService` fetches live ECB FX rates from the Frankfurter API and live Gold (`PAX Gold`) & Crypto (`BTC`, `ETH`) quotes from CoinGecko, plus real UTC-based global exchange session statuses (`BIST`, `LSE`, `XETR`, `NYSE`, `TSE`).
- **Order Execution Drawer:** `TradeService` and `TradeDrawerComponent` calculate buy/sell totals accurately and update transaction history reactively.
- **Modern Design System (SCSS):** Tokenized Dark/Light themes persisted via `localStorage`, tabular numerals for financial figures, and responsive CSS Grid/Flexbox layouts.
- **Trading Notepad & Auth Modal:** Auto-saved `localStorage` notepad and reactive-form authentication modal.

## Getting Started

```bash
npm install
npm start
```

Open `http://localhost:4200/` in your browser.

## Build & Test

```bash
# Production build
npm run build

# Unit & integration tests (Vitest)
npm test -- --watch=false
```
