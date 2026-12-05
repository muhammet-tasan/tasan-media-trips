---
name: my-next-task
description: Tell the next task for the active video from the production process S1-S14 and its priority rules (docs/PRODUCTION_PROCESS.md - content before polish, Story Cut vs. Music Cut, effects last), evidence in the project and the CapCut draft (incl. marker check), docs/LEARNINGS.md, who does it, and start it on request
disable-model-invocation: true
---
# /my-next-task

Process navigator: the user should never have to work out which step is due. Works for any video — the video comes from `PROJECT_STATUS.md` (`## ▶ Active Video`), the steps, dependencies and priority rules from `docs/PRODUCTION_PROCESS.md` (the only valid production order).

## Process
1. Read `PROJECT_STATUS.md` (Active Video block incl. **Process step**, registry, open shared workstreams such as the brand intro), `docs/PRODUCTION_PROCESS.md` (stage table with prerequisites, "Grundsätze", "Prioritätsregeln", "Automatisierung"), the standards section of the due stage (`docs/PRODUCTION_STANDARDS.md` §4 hook, §7 cut, §13 Remotion, §14 Review Check, §15 narration, §16 music/Music Cut, §17 effect markers) and `docs/LEARNINGS.md`.
2. Collect evidence, read-only:
   - `python3 scripts/video_assets.py` (raw footage, CapCut draft, newest export, project fps);
   - `python3 scripts/capcut-draft/draft_reader.py` (cuts, audio clips = music/SFX/voice-over recordings, markers, saved time of the draft);
   - `analysis/<slug>/`: `TRIP_INFO.md`, `content_review.md`, `ROUGHCUT_REVIEW*.md`, `HOOK.md`, `REVIEW_CHECK.md` (approved?), `NARRATION.md`, `effect_markers.json`, `EFFECTS.md`, `MUSIC_CUT.md`, `PUBLISH.md`; `src/<slug>/overlays/effects.json` (effect status);
   - `out/<slug>/`, `git log -5` (also shows parallel workstreams).
   - If `effect_markers.json` exists or overlays are inserted and the draft was saved after the last marker check: run `python3 scripts/capcut-draft/marker_check.py <slug>` (priority rule 2).
3. Determine the current stage with the "Erledigt, wenn" and "Voraussetzung" columns. A stage that is proven done is never restarted (principle 7) — after cut changes only check that its results still fit (markers, graphic durations, overlay timecodes). If the evidence disagrees with **Process step** in the status file, say so and trust the evidence (correct the field when the user confirms). If you cannot tell (e.g. "Schnitt steht" missing), ask exactly that one question.
3b. **Pick the next task with the priority rules** (first match wins): (1) finish a started workstream waiting for an approval or a last step, (2) cut changed since the last check and markers/overlays exist → marker check, (3) next step is the user's (S2/S3 cut, S8 markers + joint effect review, S9 recording, S10 music, approvals) → name it and offer the next independent *content* task for Claude, (4) content gaps in order S1 → S9 incl. the creative effect phase S8 (research before building; independent parts may run early), (5) after the milestone: S10 music → S11 Music Cut → S12 final effect sync + rhythmic effects (manual, user) → S13 publish → S14 retrospective, (6) channel components unrelated to the active video only on request. The user may override at any time — follow and mention the deviation in one sentence; a lasting deviation is recorded with its reason in the video's section of `PROJECT_STATUS.md`.
4. Answer, short:
   - **Stage** (S-number + name) and the evidence (parallel stages/workstreams in one line),
   - **Next task** with the rule that selected it, **who does it** (user / Claude), and what Claude can start right now,
   - the **stage's questions** from the process doc, only for the due stage, with 2–3 concrete options (e.g. S7: key messages, own experiences and verdict — the narration style itself is fixed in standards §15; S8: which markers get an animation, a sound only or nothing; S10: music character per section, which sequences stay without music),
   - 2–3 relevant entries from `docs/LEARNINGS.md` for this stage,
   - what comes after (one line).
5. End with: "Soll ich loslegen?" and, when confirmed, run the step. Update `Process step`/resume point in `PROJECT_STATUS.md` only after the step is actually done.

## Stage tools (what "run the step" means)
- S1: footage analysis (`scripts/footage-analysis/`), research per standards §14.1 → `TRIP_INFO.md`.
- S3: `/my-review-roughcut` (Story Cut review).
- S4: hook per standards §4 → `HOOK.md`; music for the hook may be chosen here (music-led sequence); `music_cut.py analyze <file>` helps cut it on the music.
- S5/S6: `/my-remotion-library` → `/my-motion-design` (§13); Route Check `scripts/new-route-check.py`; Review Check `/my-review-check`.
- After any cut change (any stage S3–S12): `python3 scripts/capcut-draft/timeline_sync.py <slug>` first — re-analyse only segments reported *neu/getrimmt*, reuse everything *verschoben*; `--accept` after the analysis.
- S7: narration per standards §15 (binding TASAN style, 25–35 % speech in the main part, humour plan per effect marker) → texts + content anchors in `analysis/<slug>/narration_scenes.json`, `python3 scripts/narration/narration_plan.py plan <slug> --write` until no warning → `NARRATION.md`; one preferred version per passage, read the whole text as one story.
- S8: creative effect phase via `/my-playful-animation` (batch): `marker_check.py` → all effects as config in `src/<slug>/overlays/effects.json` → `python3 scripts/playful/fx_batch.py <slug> all` → one joint review reel → fix only what the user flags → `fx_batch.py <slug> export <ids>`; text/pause/cut recommendations documented, never silent text changes (standards §17).
- S9: after recording: read voice-over clip positions from the draft, adapt graphic durations (Route Check `timing`, Review Check `voiceOverDauer`), re-render; `fx_batch.py <slug> table` shows whether effects still sit on their content.
- S11: `python3 scripts/music-cut/music_cut.py recommend <slug> --md analysis/<slug>/MUSIC_CUT.md`, then weigh every row against picture content, motion, narration and dramaturgy before showing the user the useful ones (standards §16).
- S12: **manual user step in CapCut (since 2026-12-05)** — never pick it as a Claude task; only remind the user and wait for "S12 done". On explicit request only: `timeline_sync.py` → `marker_check.py` → `fx_batch.py <slug> table` (standards §17.8).
- S13: thumbnails per standards §18.5 (authentic own footage only, never AI-generated imagery): candidates in `analysis/<slug>/thumbnail_candidates.json` → `python3 scripts/thumbnail/frames.py <slug>` (full-res stills from the originals + contact sheet) → `scripts/thumbnail/cutout.py` (animal cutouts for compositing) → `--publish <ids>` → 3–5 clearly different layouts in `src/<slug>/thumbnails.json` → `python3 scripts/thumbnail/export.py <slug> --scale 0.5` (draft) → look at `_vergleich.jpg` (feed sizes) and fix → `export.py <slug> --copy-capcut`; scores + A/B recommendation, title suggestions (never change the user's favourite), description with sources, chapters, tags → `analysis/<slug>/PUBLISH.md`; record A/B results there. S14: `/my-retrospective`. (Mix and grading/QC were removed from the process on 2026-12-05 — never propose them as stages.)

## Rules
- No audio analysis (levels, loudness, noise, speech, voice-over, mix) — the user's job. **Only exception:** the structure analysis of the chosen music file in S4/S11 via `scripts/music-cut/music_cut.py` (standards §16.4). Keep answers compact — no technical analysis reports.
- Never write to a CapCut draft; never propose building the rough cut or CapCut projects (user cuts, Claude reviews).
- Story Cut first: no effect or music-sync proposals in the Story Cut review; creative effects belong to S8 (after the narration, before the recording), music sync to S11/S12. Markers the user sets earlier stay valid — keep them in `effect_markers.json` and check them, never drop them.
- Any new Remotion work: `PRODUCTION_STANDARDS` §13 via `/my-motion-design`, check `/my-remotion-library` first, reuse/extend before building new; after approval register in the catalog (§9).
- Review Check (S6) via `/my-review-check`: next task when no other started workstream waits and its prerequisites hold (S1 research, clear Google entry). State in `REVIEW_CHECK.md`: missing → research; content waiting → ask for approval; approved + approved component → configure (short path); voice-over recorded (S9) → final timing, modular transparent export (`scripts/review-check/export.py`). No personal verdict in the Review Check.
- Graphic durations and overlay timecodes depend on the cut and the voice-over: place information sequences in S6 with provisional duration, finalise in S9; creative effects (S8) only after the narration (S7) is approved, unless the user explicitly overrides. Per-video deviations (e.g. NaturOparC: voice-over, music, Music Cut postponed until after the effect phase, 2026-12-03) are listed in the video's section of `PROJECT_STATUS.md` and never change the regular order.
- After every relevant phase: improvement check of `/my-daily-project-closeout` step 3 (`PRODUCTION_PROCESS` → "Kontinuierliche Verbesserung"); new insights into `docs/LEARNINGS.md`, automation ideas into the process doc's "Automatisierung" section.
- Stay within the active video unless asked.
