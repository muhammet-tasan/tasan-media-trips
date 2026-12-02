---
name: my-review-check
description: TASAN Review Check for the active video - visitor research, Google review analysis, five decision-relevant visitor questions with one review each, voice-over and scene plan, documentation; stops at the content approval (design/Remotion only on explicit request or to fill an approved component with new content)
disable-model-invocation: true
argument-hint: "[optional: slug | 'aktualisieren' | 'konfigurieren' (approved component + approved content)]"
---
# /my-review-check

Recurring closing format of every TASAN Trips video (process stage S8). **Rules and quality bar live in `docs/PRODUCTION_STANDARDS.md` §14** (method, selection criteria, structure, citations/privacy, design brief) — read it first; this skill only fixes the order of work. Never copy rules from §14 into this file.

## Process
1. **Context.** Read `PROJECT_STATUS.md` (active video, slug, process step), `docs/PRODUCTION_STANDARDS.md` §14 and §2, `docs/LEARNINGS.md` → "Recherche & Daten", and what exists in `analysis/<slug>/` (`TRIP_INFO.md`, `REVIEW_CHECK.md`, `content_review.md`, `CREATIVE_MOMENTS.md`, `ROUGHCUT_REVIEW*.md`). Reuse existing research if it is current (rating/count older than ~4 weeks or before publication → refresh the numbers only). `git status --short` first (parallel sessions, `CLAUDE.md`).
2. **Visitor perspective (S0, `TRIP_INFO.md`).** If missing or thin: type of destination, main topic, target groups, expectations, uncertainties, disappointments, specifics — written as "a family that has not decided yet". Note what the official website does **not** answer.
3. **Review research.** Follow [references/google-reviews.md](references/google-reviews.md) (browser procedure, helper script `scripts/review-check/maps-reviews.js`, pitfalls). Work through the **five perspectives** of §14.2 and report each one: (A) **Relevanteste** — first 50–100 read completely, rank + helpful count per review, weighted highest; (B) **Neueste** — loaded past the 12-month limit with the order check, **all** text reviews of that period read; (C) **Niedrigste** — recurring problems vs. one-off incidents; (D) **Höchste** — what enthusiasts name concretely; (E) **whole corpus** — distribution, Google's topic chips, keyword orders of magnitude. Plus: correct Maps entry, rating/count/distribution with date, originals checked for every quote.
4. **Questions.** Derive 8–12 candidate questions from the research (never a fixed list), score them with the §14 criteria in a table, pick the best five (other number only with a reason). Check weather, age groups, duration, price, language, accessibility, infrastructure, events as *possible* criteria, and whether the relevance top 100 point to a better question.
5. **Reviews.** One review per question by the §14 criteria, independent of the stars: a review table with **two separate layers** — Google (relevance rank, helpful count) and our editorial judgement — ties go to the higher relevance rank; critical reviews when they describe a recurring, decision-relevant problem; run the advertising test (§14.3). Own translation from the original, marked; reserves noted. When revising an earlier selection: old vs. new with a reason per change.
6. **Content plan.** Voice-over per section (insight, ~11–14 words, never reading the quote), on-screen texts, own footage per section (`content_review.md`, raw clip + start), first timing, transition from the video into the Review Check and into the verdict. Personal verdict = placeholder + targeted questions to the user — **never invent it**.
7. **Document** in `analysis/<slug>/REVIEW_CHECK.md` using [templates/REVIEW_CHECK.md](templates/REVIEW_CHECK.md); update the video's section and the process step in `PROJECT_STATUS.md` (additive, re-read first).
8. **Stop at the content approval.** Present: questions (and why they beat the alternatives), reviews with sources, limits, voice-over, scene mapping, flow, verdict questions.

## After approval (only when asked, or argument `konfigurieren` with an approved component)
- Approved component exists → **short path** (`PRODUCTION_STANDARDS` §13): write `src/<slug>/review-check.json` (content + `proxies`), `python3 scripts/review-check/make-proxies.py <slug>`, register the per-video wrapper like `src/naturoparc/ReviewCheckNaturoparc.tsx`, adjust timing/layout in the Studio Inspector to the recorded voice-over, stills of the critical frames, export after approval (`--scale=2`, §10), insert after the cut is locked.
- No approved component yet → design work via `/my-motion-design` (full path for a new format), never silently.

## Rules
- Separate: total ratings · loaded · analysed text reviews · fully read · keyword counts · external sources. No percentages in the video. Never claim completeness you cannot show.
- Initials/abbreviated names only, no profile pictures, no Google screenshots; attribution decision per §14.5.
- Learnings and method fixes go into `docs/LEARNINGS.md` / §14 / this skill right away (continuous improvement, `docs/PRODUCTION_PROCESS.md`).
