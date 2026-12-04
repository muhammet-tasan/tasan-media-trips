---
name: my-retrospective
description: Structured retrospective after a video is finished (process stage S14) - what worked, what cost time, which instructions repeated, evidence vs. assumption (incl. YouTube metrics when available) - and route every improvement to its single owning place (standards, process, skill, template, script, component, baseline, learnings backlog)
disable-model-invocation: true
argument-hint: "[optional: slug; 'kennzahlen' when YouTube metrics are available]"
---
# /my-retrospective

Binding improvement loop of `docs/PRODUCTION_PROCESS.md` → "Kontinuierliche Verbesserung" (that section owns the rules and the routing table; this skill is the order of work). Phase-level checks during production are part of `/my-daily-project-closeout` step 3, not this skill.

## Process
1. **Evidence first.** Read `PROJECT_STATUS.md` (the video's section + session log entries of the video), `analysis/<slug>/` (reviews, research, plans), `docs/LEARNINGS.md` (incl. "Offene Verbesserungen"), `git log --oneline -- analysis/<slug> src/<slug>` (iterations per component = effort signal). With argument `kennzahlen`: ask the user for YouTube Studio numbers (retention curve with drop-off timestamps, CTR, average view duration, comments, **thumbnail/title A/B result**: winning variant, watch-time share, label Winner/Performed Same/Inconclusive, test duration); never guess them. Record the A/B result in `analysis/<slug>/PUBLISH.md` → "A/B-Ergebnisse" and route design conclusions to standards §18.4 (thumbnail design language, change only with a reason).
2. **Analyse** per area: production flow, content quality, viewer perspective, research, dramaturgy, cut, voice-over, sound, motion design, Remotion, technical quality, time spent, reuse, automation, collaboration user ↔ Claude. For each: worked well / problem / unnecessary effort / instructions the user had to repeat / missing information. Mark every point **belegt** (source: file, commit, metric) or **Annahme**.
3. **Ask the user 3–5 short questions** where only they know (what felt slow, what they would not do again, satisfaction with the result).
4. **Route** each improvement with the routing table and apply clear, general ones directly (edit the owning doc/skill/template/script/component/baseline; resolve contradictions; delete outdated rules). Unclear or large items → `docs/LEARNINGS.md` → "Offene Verbesserungen" with a one-line reason.
5. **Close the video:** retrospective entry in the session log, registry status `done` (only after the user confirms publication), learnings with source + stage.
6. **Report** as one table: Bereich · Erkenntnis · belegt/Annahme · umgesetzt in (Datei) / Backlog — then the 3 most valuable changes for the next video.

## Rules
- No new skills or files "just in case"; only extract what was practised at least once.
- Approved standards/baselines change only with a recorded reason (date + why at the rule).
- Commit only own changes (explicit paths, `CLAUDE.md` → parallel sessions).
