# NEAR Bridge Status — Discord Bot

Discord bot for monitoring NEAR bridge status and network health.

## Features
- Real-time network health monitoring
- Bridge status (Rainbow Bridge, Aurora Bridge)
- Block height and sync status

## Setup
1. Create Discord bot at https://discord.com/developers/applications
2. Set `DISCORD_BOT_TOKEN` env var
3. `npm install && npm start`

## Commands
| Command | Description |
|---------|-------------|
| `!bridge` | Full bridge status |
| `!health` | Quick health check |
| `!help` | Show help |

## Testing
```bash
npm test
```
