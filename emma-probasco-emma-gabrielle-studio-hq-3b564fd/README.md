# Emma Gabrielle Studio Motherboard

A calm headquarters for Emma Gabrielle Studio — private chef, culinary educator, and creative founder in San Diego.

## What lives here

- Command: Dashboard, Studio Signals, Strategy & Priorities
- Culinary & Growth: Private Chef Studio, Sales & Partnerships, Culinary Lab
- Creative Studio: YouTube, Substack, books, and the content system
- Finance HQ, Life, and Business Brain
- Per-page bot chat drawers for all 8 active studio bots
- Live studio connections: Gmail, Google Calendar, Google Drive, Google Analytics, Stripe, Finance / Bank Sync, and Asana

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The first request seeds studio data as of December 25, 2026.

When `REDIS_URL` is set, state persists in Redis. When it is absent, the app falls back to `data/studio.json`.

If `STUDIO_PASSCODE` is unset, local development stays unlocked. If `BOT_SYNC_SECRET` is set, `/api/*` still requires a signed session cookie or `Authorization: Bearer <BOT_SYNC_SECRET>`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `STUDIO_PASSCODE` | Locks app pages behind `/unlock` and a 30-day HttpOnly session cookie |
| `SESSION_SECRET` | Optional cookie signing secret. Defaults to `STUDIO_PASSCODE` |
| `BOT_SYNC_SECRET` | Bearer token for automated Grok Bot API syncs |
| `REDIS_URL` | Redis connection string for durable studio state, including Finance HQ balances |

On Vercel, set `STUDIO_PASSCODE` and `BOT_SYNC_SECRET`. Add `REDIS_URL` for persistent bot syncs, and `SESSION_SECRET` if you want a signing secret separate from the passcode.

## API

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/unlock` | POST | Exchange the studio passcode for a session cookie |
| `/api/auth/logout` | POST | Clear the session cookie |
| `/api/state` | GET, PATCH, PUT | Full studio state, including leaks and Daily Momentum Moves |
| `/api/tasks` | GET, POST | Tasks and priorities |
| `/api/clients` | GET, POST | Clients and bookings |
| `/api/events` | GET, POST | Calendar events |
| `/api/content` | GET, POST | Content system items |
| `/api/money` | GET, POST, PATCH | Ledger, savings, budgets, and live account balances |
| `/api/signals` | GET, POST, PATCH | Studio Signals |
| `/api/chat/:botId` | GET, POST, PATCH | Per-bot chat history and drawer settings |

`PATCH /api/money` accepts an `accounts` or `balances` snapshot array so Finance HQ can show up-to-date cash and credit-card balances beside the studio ledger.

## Design

Off-white page `#fcfbfa`, blush sidebar and cards `#f4eae9`, white inputs `#ffffff`, dusty pink `#d4a3ad`, dusty mauve `#bba8b5`, soft gray `#f1f1f1`, cool hairline `#eae6e6`, and classic black.
