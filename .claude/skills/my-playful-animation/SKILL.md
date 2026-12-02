---
name: my-playful-animation
description: Build a short playful animation (animal gag, hint, short text) over real footage in the approved TASAN Playful Documentary Style - from marker to approved export
disable-model-invocation: true
---
# /my-playful-animation

Workflow for one short, playful overlay animation on the active video. **The style is binding and lives in `docs/PRODUCTION_STANDARDS.md` §12** (palette, typography, illustration, hierarchy, placement, duration, curves, sound, quality criteria, typical mistakes, export). This skill only fixes the order of work; never copy style values into it.

## Process
1. **Inputs.** Read `PROJECT_STATUS.md` (active video, slug), `docs/PRODUCTION_STANDARDS.md` §12 and §2 (faces are allowed, only long close-ups of family are a preference), `docs/REMOTION_LIBRARY.md` (reuse `src/components/playful/`: `PlayfulPhrase`, `ShoePrint`, `SteppingDots`, `DustPuff`, tokens/curves; sound blocks `scripts/playful/sfx_blocks.py`) and `analysis/<slug>/MARKER_ANALYSIS.md` / `CREATIVE_MOMENTS.md` if they exist. The saved CapCut draft is the only cut source (re-read it fresh; markers are in `time_marks`, no text, only time and title); never change the user's timeline.
2. **Understand the scene.** Take several consecutive frames from the **original clip ranges actually used** (with enlarged 4K crops for small details), check the camera movement over the animation length, find a free area, note what just happened in the scene. **Ask the user if the meaning is unclear** ("was ist gerade passiert?"); do not guess (see `LEARNINGS.md` → Playful Animationen).
3. **Concept (short).** One idea in 2–3 sentences: motif from the scene's world (no faces, no cartoon figures), key phrase (1–3 words) or none, the single accent, staging direction, beat sheet in frames (30 fps), sound events. Reuse existing components first; build new motifs as small components in `src/components/playful/` only if they are reusable.
4. **Cheap static tests first.** 4–8 stills over the real frame (variants of colour/text style/link), detail crops and a 640×360 phone check; compare critically and pick one. No video render before this.
5. **Build + render.** Own entry `src/<slug>/overlays/` (not `src/Root.tsx` while other sessions work), sound with `sfx_blocks.py` using the same frames, preview over the real segment (proxy via `--public-dir`, never committed), transparent ProRes 4444 export per §12 (alpha confirmed in CapCut, 2026-12-02).11, check with ffprobe + alpha check.
6. **Self-review** with the quality criteria and typical mistakes in §12.9/§12.10; fix weaknesses before presenting. Present the preview, the transparent file, the WAV and a short critical note. Do not claim to have heard the sound.
7. **After approval:** final files to `out/<slug>/overlays/final/` (names in §12.11), record timecode, file names and insertion time in the video's section of `PROJECT_STATUS.md`, register reusable parts in `docs/REMOTION_LIBRARY.md`, lessons in `docs/LEARNINGS.md`. Commit only your own changes (explicit paths) and push only when asked; respect parallel sessions (`CLAUDE.md`).

## Rules
- **Effect stage S12** (`docs/PRODUCTION_PROCESS.md`, `docs/PRODUCTION_STANDARDS.md` §17): playful overlays come after the milestone "inhaltlich vollständige Fassung" (S1–S8) **and after music selection and Music Cut (S9/S10)** — only then are timecodes stable. Markers are set by the user in S11; run `python3 scripts/capcut-draft/marker_check.py <slug>` before every build and every insertion and use the time "Inhalt jetzt", never the raw marker time; new markers go into `analysis/<slug>/effect_markers.json` (clip + time in the original clip; never delete entries). Choose the effect category per marker with the user (§17.3; often a small accent or none is best, §17.4). If content stages are still open, say so in one sentence and build only when the user explicitly wants it now. Development follows `docs/PRODUCTION_STANDARDS.md` §13, path "medium" (steps 3–7 above are that path).
- One animation per request unless told otherwise; the user decides the order of markers.
- Never touch the user's CapCut timeline or originals; never analyze audio (sound is judged by level/length/build only).
- Visible faces in footage are allowed; the animation itself uses none.
- Style changes only with explicit user approval (then update §12 and the tokens together, once).
