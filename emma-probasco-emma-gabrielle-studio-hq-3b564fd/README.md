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

Open [http://localhost:3000](http://localhost:3000). The first request seeds `data/studio.json` with studio data as of December 25, 2026.

## API

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/state` | GET, PATCH | Full studio state, including leaks and Daily Momentum Moves |
| `/api/tasks` | GET, POST | Tasks and priorities |
| `/api/clients` | GET, POST | Clients and bookings |
| `/api/events` | GET, POST | Calendar events |
| `/api/content` | GET, POST | Content system items |
| `/api/money` | GET, POST, PATCH | Ledger, savings, and budgets |
| `/api/signals` | GET, POST, PATCH | Studio Signals |
| `/api/chat/:botId` | GET, POST, PATCH | Per-bot chat history and drawer settings |

## Design

Off-white page `#fcfbfa`, blush sidebar and cards `#f4eae9`, white inputs `#ffffff`, dusty pink `#d4a3ad`, dusty mauve `#bba8b5`, soft gray `#f1f1f1`, cool hairline `#eae6e6`, and classic black.
