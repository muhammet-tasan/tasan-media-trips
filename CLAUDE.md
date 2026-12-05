# TASAN MEDIA Trips — Project Guide

This project creates YouTube trip videos combining DJI Pocket 3 footage, German voice-over, and Remotion-powered motion graphics.

**Editing workflow (since 2026-11-24):** CapCut is the primary video editor — **the user selects the scenes and creates the rough cut themselves**, and voice-over sync and final assembly/export also happen there. Claude does not build rough cuts or CapCut projects; its job is to **review the user's rough cut** and give concrete, time-based suggestions (dramaturgy, image quality, viewer retention, scene length, information, B-roll placement) via `/my-review-roughcut`. The footage-analysis tool stays as a supporting tool, mainly to find interesting scenes in the raw footage that the cut overlooked. Remotion is used narrowly: it builds only specific B-roll clips, maps, titles, or motion graphics for gaps identified while editing in CapCut, then those renders are imported back into CapCut. Graphic overlays are footage-independent, transparent and modular; footage choice, background effects, voice-over, music and the final mix stay in CapCut (`docs/PRODUCTION_STANDARDS.md` §10). Remotion does not organize raw footage or assemble the full video.

**Before any new Remotion work (B-roll, intro, caption, effect, scene):** check the library first — `/my-remotion-library` / `docs/REMOTION_LIBRARY.md` (reuse, combine or extend existing components; new ones are separate, configurable, project-agnostic components, see `docs/PRODUCTION_STANDARDS.md` §9). After the user approves a component, register it in the catalog (automatic, §9 checklist).

**Before any new Remotion effect, animation or visual component (binding since 2026-12-01, not only for demanding ones):** follow `docs/PRODUCTION_STANDARDS.md` §13 via the global skill `/my-motion-design` — choose the short/medium/full path, design approval before expensive implementation, approved values saved as baseline, Inspector parameters, Remotion Studio as the review environment (Terminal 1 `npm start`, Terminal 2 `claude`), stills instead of renders, technical vs. design QA reported separately, high-res export only after approval. Official Remotion skills (`/remotion-best-practices`, project-local in `.agents/skills/`) cover how to write the code.

**Production order and content before polish:** `docs/PRODUCTION_PROCESS.md` is the only valid production order (stages S1–S14 with mode manual/AI-assisted/automated, consolidated 2026-12-05: mix and grading/QC removed for good, S12 manual in CapCut; permanent changes vs. per-video exceptions listed there; dependencies, priority rules, automation status; used by `/my-next-task`): analysis → user's Story Cut → AI review → hook → intro/outro → information sequences → narration (`docs/PRODUCTION_STANDARDS.md` §15) → **creative effect phase S8** (effect markers + humorous/educational animations and SFX, §17, `scripts/playful/fx_batch.py`) → voice-over → music → Music Cut (§16, `scripts/music-cut/music_cut.py`) → final effect sync + rhythmic effects (S12, manual user step in CapCut) → publish incl. thumbnails (S13, §18) → retrospective (S14). The content-complete version (S1–S9) comes before music and the Music Cut.

**Before any thumbnail work (S13):** follow `docs/PRODUCTION_STANDARDS.md` §18 (binding since 2026-12-05 for every video): authentic own footage only, never AI-generated imagery or AI-cliché styling — but authentic ≠ minimalist: bold compositing of real shots, big dominant animals, strong type (round 1 rejected for looking like slides/brochures; no design language fixed until the user approves), 3–5 clearly different layouts, feed-size check, A/B results recorded in `analysis/<slug>/PUBLISH.md`. Tools: `scripts/thumbnail/frames.py` (full-res stills from the originals), `scripts/thumbnail/cutout.py` (animal cutouts, local rembg), layered renderer `src/thumbnail/` with config `src/<slug>/thumbnails.json`, `scripts/thumbnail/export.py` (4K/1280 JPG + feed comparison). Automate the technical steps, never the creative choice.

**Before planning a video's ending / Google reviews:** run `/my-review-check`; rules in `docs/PRODUCTION_STANDARDS.md` §14 (TASAN Review Check: open-ended review analysis in five perspectives, the most valuable insights with original reviews as evidence, editorial headlines, quotes only from the original, content approval before design, never invent quotes, names or the user's verdict). Generic component `src/review-check/` (ENTWURF v2, not approved; v1 kept as preset), content per video in `src/<slug>/review-check.json`.

**Continuous improvement (binding):** after every relevant phase apply clear improvements directly in their owning place, after every video `/my-retrospective` — rules and routing table in `docs/PRODUCTION_PROCESS.md` → "Kontinuierliche Verbesserung".

**Before any playful animation (animal gag, hint, short text over footage — creative effect phase S8, after the narration and before the voice-over; rhythmic effects and final sync S12 = manual user step in CapCut since 2026-12-05, no mandatory Claude analysis):** run `python3 scripts/capcut-draft/marker_check.py <slug>` (CapCut markers do not move with the content) and read `docs/PRODUCTION_STANDARDS.md` §12 (TASAN Playful Documentary Style, approved 2026-11-29) + §17 and work via `/my-playful-animation` (batch: all effects as config in `src/<slug>/overlays/effects.json`, `python3 scripts/playful/fx_batch.py <slug> all` → one joint review reel); reuse `src/components/playful/` (`PlayfulScene` renderer) and `scripts/playful/sfx_blocks.py`, no own colours/curves/sound recipes.

**Before starting any new B-roll:** read `docs/BROLL_GUIDELINES.md` and check for an existing relevant reference implementation (e.g. `src/mulhouse-automobile-museum/MulhouseRouteCheck.tsx` for geographic Route Check graphics) before writing any code. This is mandatory, not optional — it exists to avoid repeating the many visual/timing iterations the first Route Check needed.

**Before reviewing a rough cut or giving any editorial advice (not just B-rolls):** read `docs/PRODUCTION_STANDARDS.md` (§7 defines the review workflow). It is the binding editorial standard for channel positioning, family-footage/privacy rules, the hook, storytelling/editing structure, and the reusable-infographics catalog — applies by default to every future video; project-specific exceptions must be documented, not silently taken.

## How to Work with This Project

### Session Management
Each session should follow a clear start → work → checkpoint cycle:

1. **Start a session:** `/my-continue-project` reviews PROJECT_STATUS.md and offers direction
2. **Work:** Make edits, run tests, implement features
3. **End a session:** `/my-daily-project-closeout` creates a checkpoint to preserve continuity

### Project Organization
Each trip project gets a canonical slug (e.g. `mulhouse-automobile-museum`) used consistently across:
`public/images/<project-slug>/`, `src/<project-slug>/`, `out/<project-slug>/`.
Keep it shallow — no extra nested folders unless a project genuinely grows large enough to need them.
Shared infrastructure (`public/geo/`, `public/maplibre/`) stays where it is, not inside a project folder.
`src/Root.tsx` and `src/index.ts` stay at the `src/` root as application-level entry files.

### Key Files
- **PROJECT_STATUS.md** – Persistent project memory (Active Video block, Video Registry, per-video sections, session log, lessons learned); updated at session end by `/my-daily-project-closeout`
- **docs/REMOTION_LIBRARY.md** – Catalog of all own Remotion components (status, path, config, limits, refactoring list); entry point `/my-remotion-library`; extended after every approved component
- **docs/BROLL_GUIDELINES.md** – Mandatory reusable B-roll design/timing/hierarchy standards; consult before any new B-roll
- **docs/PRODUCTION_PROCESS.md** – The fixed production process (stages S1–S14, dependencies, Story Cut vs. Music Cut, music strategy, priority rules "content before polish", who does what, how each stage is recognized as done, implemented/planned automation); `/my-next-task` navigates by it; applies to every video
- **docs/LEARNINGS.md** – Cross-video learnings, tips and tricks; extended at every closeout and retro (S14), read before each stage
- **docs/PRODUCTION_STANDARDS.md** – Mandatory channel/editorial standards (positioning, family/privacy, branding concept, hook, storytelling structure, infographics catalog, §12 Playful Documentary Style, §13 Remotion development process, §14 TASAN Review Check, §15 narration, §16 music & Music Cut, §17 effect markers, §18 thumbnails); consult before planning or cutting any video
- **docs/FOOTAGE_ANALYSIS.md** – Supporting footage-sighting tool (metadata/thumbnails/gallery for raw DJI clips; §10: finding overlooked scenes); consult before extending `scripts/footage-analysis/`
- **PROJECT_STATUS.md → `## Video Assets (portable)`** – per-video mapping slug → CapCut folder name/raw/export/draft (names only, no absolute paths); `scripts/video_assets.py` resolves the machine-specific paths (env `TASAN_CAPCUT_ROOT`, optional gitignored `.claude/local.json`). Add a row for every new video. Tests: `python3 scripts/test-video-assets.py`
- **docs/CAPCUT_DRAFT_RESEARCH.md** – PARKED research on generating CapCut projects; preserved knowledge only, do not build on it. Reading a CapCut draft read-only for review is fine
- **docs/NOTIFICATIONS.md** – Optional mobile push notifications (ntfy.sh) for this project; global skill `/my-notification once|on|off|status`, off by default per session (run `python3 scripts/test-notifications.py` after touching the hooks)
- **.claude/skills/** – Workflow skills (slash commands) for project management (project skills; `/my-notification` is global in `~/.claude/skills/`)
- **src/** – Remotion compositions (React + TypeScript) for targeted B-roll/graphics only, not full video assembly
- **scripts/capcut-draft/** – read-only CapCut draft tools: `draft_reader.py` (cuts, audio clips, markers, fps, CapCut beat data), `marker_check.py` (effect markers vs. their content, list in `analysis/<slug>/effect_markers.json`), `timeline_sync.py` (after every cut change: shifted vs. really changed content against `analysis/<slug>/cut_snapshot.json` — re-analyse only what changed); `build_draft.py` is PARKED. Narration: `scripts/narration/narration_plan.py` (content-anchored voice-over plan, standards §15)
- **scripts/music-cut/music_cut.py** – local music structure analysis (BPM, beats, bars, accents, sections, intensity) and frame-exact cut recommendations for CapCut (Music Cut, S11; the only permitted audio analysis, standards §16.4)
- **scripts/footage-analysis/** – Standalone Python tool for sighting raw footage before a CapCut rough cut; not Remotion, not part of the composition code
- **public/** – Static assets and video files

### Parallel Claude sessions (binding, central rule)
Several Claude Code sessions often work in this same working directory at once. Every session and skill follows these rules (skills reference this section instead of repeating it):
- At the start of a task run `git status --short`; treat all pre-existing changes as **potentially another session's**.
- Re-read a shared document (PROJECT_STATUS.md, docs/*, skills, CLAUDE.md) immediately before editing it; prefer targeted, additive edits over rewriting whole files.
- Never overwrite, revert or discard another session's changes; never use destructive git commands (`checkout --`, `restore`, `reset --hard`, `clean`, `stash`) to remove foreign changes.
- No `git add .`, `git add -A` or `git commit -a`. Stage explicit paths; check `git diff --cached` before every commit; commit only changes clearly your own. A file containing several sessions' changes: stage only your own hunks (e.g. build the blob from HEAD + your lines with `git hash-object`/`git update-index`) or leave it to the joint closeout.
- A session may finish and commit its own subject-matter work at any time, but must **not consolidate the whole project** (Active Video block, registry, session log, structure cleanup) while other sessions are still working — see `/my-daily-project-closeout`.

### Principles
- **No automatic git push** – Stage changes intentionally
- **Meaningful checkpoints** – Preserve architectural reasoning
- **Resumability** – Future sessions inherit full context
- **Simplicity** – Only add what serves the workflow

## Videos
Which video is active, which are paused/done/planned, and where to resume are tracked **only** in `PROJECT_STATUS.md` (`## ▶ Active Video` + `## Video Registry`). Do not list videos or their status here — it goes stale. The `/my-*` skills read that structure generically and verify it against git history; trust evidence over a stale status file and fix the file.

## Technical Setup
- **Remotion:** React-based video composition
- **TypeScript:** Full type safety for compositions
- **Node.js:** Build and runtime environment

For implementation details, see the specific task when starting work.
