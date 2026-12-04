---
name: my-list-commands
description: List all custom project commands
disable-model-invocation: true
---
# /my-list-commands

Lists all available project management commands.

## Custom Commands for TASAN MEDIA Trips

This project includes eleven specialized commands to streamline workflow:

1. **`/my-project-status`** — Active video first (phase, resume point, next steps), then other videos; verified against git history

2. **`/my-continue-project`** — Resumes the active video at its exact work step (reads PROJECT_STATUS.md, checks git history)

3. **`/my-next-task`** — Process navigator: tells the next stage of the fixed production process (`docs/PRODUCTION_PROCESS.md`) for the active video, who does it, asks the stage's questions and relevant learnings

4. **`/my-daily-project-closeout`** — Executes standardized end-of-session checkpoint:
   - Updates PROJECT_STATUS.md with session progress
   - Documents architectural decisions and lessons learned
   - Validates project structure (no stale files, proper organization)
   - Stages meaningful git commits (no automatic push)
   - Preserves continuity for next session

5. **`/my-list-commands`** — Displays this list

6. **`/my-review-roughcut`** — Reviews your CapCut rough cut of the active video with time-based suggestions (dramaturgy, image quality, retention, scene length, information, B-roll placement, privacy) and points out overlooked raw-footage scenes; writes `analysis/<slug>/ROUGHCUT_REVIEW.md`.

7. **`/my-notification once|on|off|status`** — Global (all projects) ntfy.sh push switch: `once` = next task only, `on` = whole session, `off`, `status`. Off by default in every new session. See `docs/NOTIFICATIONS.md`.

8. **`/my-remotion-library`** — Central entry to our own Remotion components: without arguments a categorized overview (available / internal / planned); with a task it finds and reuses existing components before anything new is built. Catalog: `docs/REMOTION_LIBRARY.md`.

9. **`/my-playful-animation`** — Builds one short playful overlay animation (animal gag, hint, short text) over real footage in the approved TASAN Playful Documentary Style (`PRODUCTION_STANDARDS` §12): understand the scene from the marker, cheap static tests, render with sound, transparent export, documentation.

10. **`/my-review-check`** — TASAN Review Check for the active video: open-ended Google review analysis, the most valuable visitor insights (default five) with one original review each as evidence, editorial headlines, voice-over and scene plan; stops at your content approval (then configures the Remotion component).

11. **`/my-retrospective`** — Structured retrospective after a video is finished (stage S14): what worked, what cost time, evidence vs. assumption (YouTube metrics when available), and every improvement routed to its owning doc/skill/template/script/component.

These commands maintain PROJECT_STATUS.md as architectural memory, ensuring continuity across sessions and handoffs.
