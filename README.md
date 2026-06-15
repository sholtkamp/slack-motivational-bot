# slack-motivational-bot

Sends a daily motivational quote to a list of Slack users via DM.

## Setup

1. **Configure the bot token**
   ```
   cp .env.example .env
   # Edit .env and set SLACK_BOT_TOKEN
   ```

2. **Configure recipients**
   ```
   cp config/recipients.example.json config/recipients.json
   # Edit config/recipients.json with real Slack user IDs
   ```
   Find a user's ID in Slack: click their profile → ⋯ → *Copy member ID*.

3. **Run with Docker**
   ```
   docker compose up --build
   ```

## Cron schedule

Default: every 5 minutes. Override via `CRON_SCHEDULE` in `.env`:
```
CRON_SCHEDULE=0 9 * * 1-5   # Mon–Fri at 9:00am
```

## Required Slack bot scopes

- `chat:write`
- `im:write`
- `users:read`
