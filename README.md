# AhBank Financial Markets Terminal

A responsive, real-time financial markets terminal built with **Angular 22**, **TypeScript (strict mode)**, **Sass (SCSS)**, **RxJS**, and **Vitest**.

> Originally prototyped as a multi-page static HTML/CSS/JS site (preserved under [`legacy/`](./legacy)), the project was re-architected into a modular, testable Single Page Application.

---

## Architecture & Engineering Highlights

- **Standalone Components & Lazy Routing:** Route-level code splitting via [`app.routes.ts`](./src/app/app.routes.ts) across Dashboard (`/`), Markets Explorer (`/markets/:category`), Global Exchange Sessions (`/calendar`), Account & Portfolio (`/account`), and Corporate/Legal (`/legal/:section`).
- **Real-Time Reactive Data Streams (RxJS):**
  - **Binance Public WebSocket:** Streams live sub-second ticker updates (`USDTTRY`, `EURUSDT`, `GBPUSDT`, `PAXGUSDT`, `BTCUSDT`, `BTCTRY`, `ETHUSDT`) with automatic reconnect and pause/resume control.
  - **Frankfurter (ECB) & CoinGecko APIs:** Hydrates initial FX cross-rates (`CHF/TRY`, `USD/JPY`, `USD/CAD`, `AUD/USD`, `EUR/GBP`, `EUR/JPY`, `CHF/JPY`), Gold (`XAU/USD`, `GLDGR`), and Crypto prices using `forkJoin` and graceful `catchError` fallbacks.
  - **Live Exchange Sessions:** Computes `OPEN` / `CLOSED` statuses for `BIST`, `LSE`, `XETR`, `NYSE`, and `TSE` directly from UTC time and official trading hours.
- **Order Execution & Portfolio State:** [`TradeService`](./src/app/core/services/trade.service.ts) validates order quantities, updates portfolio holdings and weighted average cost on `BUY` orders, rejects `SELL` orders exceeding held balances, and records transactions reactively.
- **Modular SCSS Design System:** Tokenized Dark/Light themes ([`_tokens.scss`](./src/styles/_tokens.scss), [`_mixins.scss`](./src/styles/_mixins.scss)) persisted in `localStorage`, `tabular-nums` alignment for financial figures, and responsive CSS Grid/Flexbox layouts.
- **Accessibility & UX:** Keyboard `Escape` support for modals and slide-over drawers, persistent Watchlist, multi-column sorting, SVG Sparkline trends, and an auto-saved Trading Notepad.

---

## Project Structure

```text
src/
├── app/
│   ├── core/
│   │   ├── models/          # Strict TypeScript interfaces & union types
│   │   └── services/        # RxJS state, WebSocket/HTTP feeds, Trade, Theme, Watchlist, Notepad
│   ├── features/
│   │   ├── dashboard/       # Live ticker strip, Watchlist, FX, Gold & Crypto, Exchanges
│   │   ├── markets/         # Category tabs, multi-column sorting, watchlist pinning
│   │   ├── calendar/        # Real-time UTC global exchange sessions
│   │   ├── account/         # Portfolio holdings & order execution history
│   │   └── legal/           # Corporate & privacy documentation
│   ├── layout/navbar/       # Mega-menu, global search, live toggle, theme & clock
│   └── shared/              # TradeDrawer, NotepadDrawer, AuthModal, Sparkline
└── styles/                  # Global SCSS tokens & responsive mixins
```

---

## Getting Started

```bash
npm install
npm start
```

Navigate to `http://localhost:4200/`.

---

## Build, Format & Testing

```bash
# Production build (with bundle size budgets)
npm run build

# Unit & integration tests (Vitest + Angular TestBed + HttpTestingController)
npm test -- --watch=false

# Format check / write
npx prettier --check "src/**/*.{ts,html,scss}"
```

### Continuous Integration

GitHub Actions ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)) automatically runs `npm ci`, `npm run build`, and `npm test -- --watch=false` on every push and pull request to `main` / `master`.
