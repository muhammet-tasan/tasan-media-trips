---
name: my-next-task
description: Tell the next task for the active video from the production process and its priority rules (docs/PRODUCTION_PROCESS.md - content before polish), evidence in the project and docs/LEARNINGS.md, who does it, and start it on request
disable-model-invocation: true
---
# /my-next-task

Process navigator: the user should never have to work out which step is due. Works for any video — the video comes from `PROJECT_STATUS.md` (`## ▶ Active Video`), the steps from `docs/PRODUCTION_PROCESS.md`.

## Process
1. Read `PROJECT_STATUS.md` (Active Video block incl. **Process step**, registry, open shared workstreams such as the brand intro), `docs/PRODUCTION_PROCESS.md` (stages **and** the section "Prioritätsregeln"), `docs/PRODUCTION_STANDARDS.md` §7 (cut), §13 (Remotion process), §14 (Review Check), and `docs/LEARNINGS.md`.
2. Collect evidence, read-only: `python3 scripts/video_assets.py` (raw footage, CapCut draft, newest export), `analysis/<slug>/` (which of `TRIP_INFO.md`, `content_review.md`, `ROUGHCUT_REVIEW*.md`, `NARRATION.md`, `GRAFIKPLAN.md`, `REVIEW_CHECK.md` (approved?), `PUBLISH.md` exist), `out/<slug>/`, the draft's segment count/duration (read-only `draft_content.json`), `git log -5` (also shows parallel workstreams).
3. Determine the current stage with the "Erledigt, wenn" column of the process table. If the evidence disagrees with the **Process step** in the status file, say so and trust the evidence (then correct the field when the user confirms). If you cannot tell (e.g. the user's "Schnitt steht" is missing), ask exactly that one question.
3b. **Pick the next task with the priority rules** of `docs/PRODUCTION_PROCESS.md` (first matching rule wins): (1) finish a started workstream that waits for an approval or a last step, (2) if the next step is the user's, name it and offer the next independent *content* task for Claude, (3) close content gaps in stage order S0 → S8 (research before building; independent parts such as S0, Review-Check research, Route Check, channel components may run early), (4) S9 polish (playful/scene animations) only after the milestone "inhaltlich vollständige Fassung", (5) channel components without relation to the active video only on request. The user may override at any time — then follow and mention the deviation in one sentence.
4. Answer, short:
   - **Stage** (S-number + name) and the evidence it is based on (parallel stages/workstreams in one line),
   - **Next task** with the priority rule that selected it, **who does it** (user / Claude), and what Claude can start right now,
   - the **stage's questions** from the process doc — ask them only for the stage that is due (e.g. S4: narration style, perspective, length, key messages) and give 2–3 concrete options,
   - 2–3 relevant entries from `docs/LEARNINGS.md` for this stage,
   - what comes after (one line).
5. End with: "Soll ich loslegen?" and, when confirmed, run the step (e.g. `/my-review-roughcut` logic for S3). Update `Process step`/resume point in `PROJECT_STATUS.md` only after the step is actually done.

## Rules
- Never analyze audio (levels, loudness, noise, music, speech); audio is the user's job. Keep answers compact — no technical analysis reports.
- S3 ends with the standard close (changes bottom-up → hook → new export → short visual review without audio → user approval → S4 narration); after the approval go straight to the narration questions.
- Any new Remotion work (S7, S8 Review Check, S9): follow `PRODUCTION_STANDARDS` §13 via `/my-motion-design` (choose the short/medium/full path), check `/my-remotion-library` (`docs/REMOTION_LIBRARY.md`) first, reuse/extend before building new; after the user approves a component register it in the catalog (§9).
- Review Check (S8) via `/my-review-check`: it is the next task when no other started workstream waits (rule 1) and its prerequisites hold — S0 research exists (or is done inside the skill) and the Google entry is clear; the research may run before the cut is locked. State in `analysis/<slug>/REVIEW_CHECK.md`: missing → research; content waiting → ask for approval; content approved + approved component → configure (short path); recorded voice-over + locked cut → timing, modular transparent export (`scripts/review-check/export.py`), insert. No personal verdict in the Review Check (the user adds one in CapCut if wanted).
- S13 retrospective via `/my-retrospective`; after every relevant phase the improvement check of `/my-daily-project-closeout` step 3 (`PRODUCTION_PROCESS` → "Kontinuierliche Verbesserung").
- Never propose building the rough cut or CapCut projects (user cuts, Claude reviews).
- Do not skip ahead: graphics whose duration or timecode depends on the cut/narration (S6/S7 placement, S9 overlays) only after the cut stands and the narration exists, unless the user explicitly overrides; never recommend S9 polish while content stages are open.
- Stay within the active video unless asked.
- New insights gained while doing a step go into `docs/LEARNINGS.md`, not only into the chat.
