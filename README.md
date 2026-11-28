# TASAN MEDIA Trips

YouTube trip videos with DJI Pocket 3 footage, German voice-over, and Remotion-powered motion graphics.

## Workflow
1. Manual editing in CapCut (DJI Pocket 3 footage)
2. German voice-over recording
3. Remotion/React supporting B-roll and motion graphics
4. Final editing back in CapCut

## Project Structure
```
.claude/skills/        # Claude Code workflow skills (slash commands)
src/                   # Remotion composition source
public/                # Static assets
PROJECT_STATUS.md      # Persistent project memory
CLAUDE.md              # Project documentation
```

## Quick Start
- `/my-project-status` – Active video first, then other videos
- `/my-continue-project` – Resume the active video at its exact step
- `/my-daily-project-closeout` – End-of-session checkpoint
- `/my-next-task` – Next step of the production process for the active video
- `/my-notification once|on|off|status` – Global push-notification switch for the session (off by default; see `docs/NOTIFICATIONS.md`)
- `/my-review-roughcut` – Review your CapCut rough cut with time-based suggestions
- `/my-list-commands` – Show all commands

See CLAUDE.md for full documentation.
