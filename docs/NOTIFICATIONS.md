# Mobile Notifications (ntfy.sh) — global

Push notifications to your phone via [ntfy.sh](https://ntfy.sh), topic `tasan-trips`. One **global** skill, available in all projects, controls them per session.

## Usage

`/my-notification <option>`

| Option | Effect |
|---|---|
| `once` | Next task only, then switches itself off |
| `on` | Every task of this session |
| `off` | Off |
| `status` | Shows the current mode |

- **New sessions always start OFF** (also on resume/clear; compact keeps the mode).
- **Sessions are independent** (state per `session_id`).
- Combinable with a task or `/goal`: `/my-notification once Mach X`, `/goal /my-notification once Erledigt wenn Y`. With text in the same prompt `once` applies to *that* task; bare `/my-notification once` applies to the *next* prompt.
- Without or with an invalid option the hook shows the option list.
- A bare control command never pings for itself.
- **Autocomplete:** Claude Code officially supports only `argument-hint` for skills (shown as `[once|on|off|status]` after the name). Real value completion like `/effort` is not available for custom skills (checked in the skills docs, 2026-11-28).

## What triggers a push (only while a task is armed)

- **Task finished** — `Stop` hook. For `/goal` runs the hook waits for the goal verdict (written a few seconds after Stop) and pings only when the goal is met (or no verdict arrives). Intermediate turns are silent.
- **Claude needs input/approval** — `Notification` hook, not the plain `idle_prompt`. In `once` mode only while the armed task runs.

Fixed messages ("Auftrag beendet" / "Claude braucht deine Eingabe/Freigabe"), title "TASAN Trips" (`TASAN_NTFY_TITLE`). Never prompt text, file contents or tool output.

## How it works (files are global, not in this repo)

- `~/.claude/skills/my-notification/SKILL.md` — skill with `argument-hint`; only acknowledges (`ok`) or runs a task attached to the command.
- `~/.claude/hooks/notify.py` — the single script (`prompt|stop|notification|start|end`). The `UserPromptSubmit` hook sees the raw prompt (`/my-notification once …`), switches the mode and confirms via `systemMessage`; the model does not set state.
- `~/.claude/settings.json` — wires the 5 hooks, denies Claude's own edit/`touch`/shell access to `~/.claude/notify-state/`. The project `.claude/settings.json` no longer holds notification hooks (they would duplicate pings).
- State: `~/.claude/notify-state/<session_id>` = `{mode, task_pid, goal}`; `task_pid` binds the armed task to the hook payload's `prompt_id`, so a Stop of any other task never pings. State unused for 12 h is purged.
- Overrides (tests): `TASAN_NTFY_BASE`, `TASAN_NTFY_TOPIC`, `TASAN_NTFY_TITLE`, `TASAN_NOTIFY_STATE_DIR`, `TASAN_NOTIFY_GOAL_WAIT`, `TASAN_NOTIFY_HOOK`.
- **Tests:** `python3 scripts/test-notifications.py` — 50 checks against a local mock server (no real pushes): all four options, once auto-reset, bare commands, interruption, notification event, foreign `prompt_id`, parallel sessions, `/goal`, lifecycle, robustness. Re-run after touching the hook.

## Known limitations

1. Token matching is textual: a standalone `/my-notification <option>` anywhere in a prompt switches the mode, also when merely mentioned in a sentence. In backticks/quotes it does not count.
2. Goal verdict timing: Stop polls up to 12 s per goal turn.
3. Interrupts fire no hook: an interrupted `once` task is reset by the next prompt; `on` simply stays on.
4. ntfy.sh topics are not access-controlled; use a long random `TASAN_NTFY_TOPIC` if unwanted pushes appear.
5. Global files are not versioned in this repo. The old `.claude/notify-state/` folder here is obsolete (gitignored) and can be deleted by hand.
