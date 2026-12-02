---
name: my-review-check
description: TASAN Review Check for the active video - open-ended Google review analysis (five perspectives, relevance weighted), the most valuable visitor insights with one original review each as evidence, editorial headlines, voice-over and scene plan, documentation; stops at the content approval, then configures the existing Remotion component
disable-model-invocation: true
argument-hint: "[optional: slug | 'aktualisieren' | 'konfigurieren' (approved component + approved content)]"
---
# /my-review-check

Recurring closing format of every TASAN Trips video (process stage S6, information sequences): an editorial summary of what visitors report, each insight backed by one original review. **Rules and quality bar live in `docs/PRODUCTION_STANDARDS.md` §14** (perspectives, insight selection, headlines, labels, voice-over, citations/names/legal, design brief) — read it first; this skill only fixes the order of work. Never copy rules from §14 into this file.

## Process
1. **Context.** `git status --short` first (parallel sessions, `CLAUDE.md`). Read `PROJECT_STATUS.md` (active video, slug, process step), `docs/PRODUCTION_STANDARDS.md` §14 and §2, `docs/LEARNINGS.md` → "Recherche & Daten", and what exists in `analysis/<slug>/` (`TRIP_INFO.md`, `REVIEW_CHECK.md`, `content_review.md`, `CREATIVE_MOMENTS.md`, `ROUGHCUT_REVIEW*.md`). Reuse existing research; refresh only what is outdated (rating/count older than ~4 weeks or before publication).
2. **Audience (S1, `TRIP_INFO.md`).** If missing or thin: type of destination, target groups, expectations, uncertainties, disappointments — written as "a family that has not decided yet". Visitor questions are an internal tool here, not the output. Note what the official website does **not** answer.
3. **Review research** in the five perspectives of §14.2 via [references/google-reviews.md](references/google-reviews.md) (browser procedure, helper `scripts/review-check/maps-reviews.js`): Relevanteste in the audience's language (first 50–100, weighted highest), Neueste (12 months complete, order check), Niedrigste, Höchste, whole corpus (topics, distribution). Originals for every possible quote.
4. **Open-ended analysis.** Mark especially relevant reviews and concrete experiences; bundle recurring themes; separate positive, mixed and negative experiences; recurring problems vs. one-offs; contradictions. Do **not** start from a fixed list of questions or topics.
5. **Insights.** Formulate 8–12 candidate insights, score them in a table (§14.3 criteria, information value for *this* destination first), choose the best — default five, four or six with a reason, little overlap.
6. **Evidence.** One original review per insight (§14.3: independent of the stars, concrete, current, relevance rank as tie-breaker, critical voices when they describe a recurring problem); two documented layers (Google rank/helpful vs. editorial judgement); advertising test. Own translation from the original, marked. Reviewer: initials, public first name and surname *length* only (reference step 5).
7. **Headlines and labels.** Short editorial headline per insight (§14.3), optional label only where the research carries it.
8. **Voice-over, scenes, timing.** Voice-over per section (context the headline and card do not give, never the quote), transitions, a scene suggestion per section for CapCut (`content_review.md`, raw clip + start — the user places the footage; card side so typical motifs stay free), first timing (hold time follows quote length).
9. **Document** in `analysis/<slug>/REVIEW_CHECK.md` using [templates/REVIEW_CHECK.md](templates/REVIEW_CHECK.md), incl. sources and research limits; update the video's section and process step in `PROJECT_STATUS.md` (additive, re-read first).
10. **Stop at the content approval.** Present: insights and why (vs. alternatives), reviews with sources, positive/mixed/critical balance, headlines, voice-over, scene suggestions, limits. **No personal verdict** in the Review Check (§14.4) — never invent one.

## After approval (only when asked, or argument `konfigurieren`)
- Approved component → **short path** (`PRODUCTION_STANDARDS` §13): write `src/<slug>/review-check.json` (format of `src/naturoparc/review-check.json`, no `fazit`), per-video wrapper like `src/naturoparc/ReviewCheckNaturoparc.tsx` (current transparent preset + `normalizeFrage`; it registers the whole sequence plus one module composition per part), enter `voiceOverDauer` per section once the voice-over is recorded, check card sides against the motifs, stills of the critical frames; reading-speed check per quote (§14.4); modular transparent export with `scripts/review-check/export.py` (ProRes 4444 + alpha is confirmed in CapCut: optional quick test of one part at 1080p, then `--teile alle --aufloesung 2160 --final` → `out/<slug>/review-check/final/`; delete superseded test exports); the user places the files over footage in CapCut.
- No approved component yet → design work via `/my-motion-design` on the existing component (`src/review-check/`, presets in `presets.ts`), never silently and never as a rebuild.
- Afterwards: improvement check (closeout step 3) — learnings to `docs/LEARNINGS.md`, method fixes to §14 / this skill / template.

## Rules
- Separate: total ratings · loaded · analysed text reviews · fully read · keyword counts · external sources. No percentages in the video. Never claim completeness you cannot show.
- No profile pictures, no Google screenshots, no full surnames stored or shown; name display per §14.5.
