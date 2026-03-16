# KidsFinder Agent Team — Setup Guide

## Architecture

```
You (Telegram) ──► kf-feature-dev (FeatureDev 🚀)
                        │
                        ├── Picks from BACKLOG.md
                        ├── Implements features
                        └── Pushes PRs

                   kf-reviewer (Reviewer 👁️)
                        │
                        ├── Reviews all open PRs
                        └── Approves or requests changes

                   kf-bug-hunter (BugHunter 🐛)
                        │
                        ├── Scans for bugs
                        └── Pushes fix PRs

                   kf-polish (Polish ✨)
                        │
                        ├── Improves UI/UX
                        └── Pushes polish PRs
```

## Schedule (Weekdays)

| Time | Agent | Action |
|------|-------|--------|
| 8:00 AM | BugHunter 🐛 | Scan & fix bugs |
| 9:00 AM | FeatureDev 🚀 | Build feature #1 |
| 10:00 AM | Reviewer 👁️ | Review morning PRs |
| 1:00 PM | Polish ✨ | UI improvement |
| 2:00 PM | Reviewer 👁️ | Review afternoon PRs |
| 3:00 PM | FeatureDev 🚀 | Build feature #2 |
| 6:00 PM | Reviewer 👁️ | Final review pass |

## ONE Manual Step Required

### Create KidsFinder Telegram Bot

1. Open Telegram and message [@BotFather](https://t.me/BotFather)
2. Send `/newbot`
3. Name: `KidsFinder Dev`
4. Username: `kidsfinder_dev_bot` (or any available name)
5. Copy the bot token BotFather gives you
6. Paste it into `~/.openclaw/openclaw.json`:
   - Find `"kidsfinderbot"` → `"botToken": "REPLACE_WITH_KIDSFINDER_BOT_TOKEN"`
   - Replace with your actual token
7. Restart the gateway: `openclaw gateway restart`
8. Message the bot on Telegram — you'll be talking to FeatureDev

## Talking to Agents via Telegram

Message the KidsFinder bot and you're talking to **FeatureDev**. Examples:

- "What's next on the backlog?"
- "Implement the saved activities feature"
- "How many open PRs are there?"
- "What did you ship today?"
- "Run a review cycle"

FeatureDev can also trigger other agents if needed.

## Merging PRs

Agents create PRs but **never merge**. You merge when ready:
- Review PRs at: `gh pr list` or GitHub web
- Merge: `gh pr merge <number> --squash`

## Monitoring

```bash
# Check agent status
openclaw agents list --bindings

# View agent logs
openclaw sessions list --agent kf-feature-dev

# Check gateway health
openclaw status
```
