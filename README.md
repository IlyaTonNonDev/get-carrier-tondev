# TONDEV Job Bot

Minimal Express service that accepts job applications and forwards them to a Telegram chat.

## Endpoints
- `GET /health` — health check
- `POST /apply` — accepts JSON payload and sends it to Telegram

Expected body (all fields required):
```json
{
  "role": "director-of-memes",
  "fullName": "Satoshi Dev",
  "email": "you@ton.dev",
  "telegram": "@handle",
  "location": "Dubai · GMT+4",
  "experience": "3-5 bullets",
  "portfolio": "https://linktr.ee/you",
  "motivation": "What you'll ship in 30-60 days"
}
```

## Setup
1) Copy `.env.example` to `.env` and fill `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`.
2) Install deps: `npm install`
3) Run: `npm run start` (default port 8080) or set `PORT`.

## Notes
- Uses native `fetch` (Node 18+). No keys are checked into the repo.
- Validation via `zod`; on error returns 400 with field issues.
