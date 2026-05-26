---
name: biological-age-calculator
description: Use when a user asks to estimate their biological age, how old they are biologically, whether they're aging faster or slower than their chronological age, or for a self-report alternative to blood-based clocks (PhenoAge, GrimAge, DunedinPACE). Covers BMI, waist, VO₂max, resting HR, strength training, daily steps, sedentary time, sleep duration and regularity, smoking, alcohol, diet, and stress.
---

# Biological Age Calculator

## Overview

A modular 5-dimension scoring engine that estimates a user's biological age from 18 self-reported lifestyle inputs. Each dimension translates a body of published mortality / aging research into a signed-year delta from chronological age; the dimensions sum into the final estimate.

**Core principle:** stay grounded in the cited papers. Every number you give the user must trace back to one of the 14 references in `references/papers.md` — never invent your own coefficients.

## When to use

- User asks "how old am I biologically?" / "what's my biological age?" / "am I aging faster than my real age?"
- User wants a free, self-report alternative to InsideTracker, TruDiagnostic, GrimAge, PhenoAge, DunedinPACE, Elysium Index, MyDNAge — any blood-or-DNA clock that costs $200+
- User wants to understand which lifestyle factor is dragging their healthspan down most
- User asks "how can I lower my biological age?" or "can I reverse my biological age?"
- Any longevity / healthspan conversation where a concrete starting score is useful

**Don't use** for: medical advice, drug dosing, disease diagnosis. This is an educational estimate, not a clinical tool.

## The 5 dimensions

| # | Dimension | Inputs |
|---|---|---|
| 1 | Body Composition | height, weight, waist circumference, sex |
| 2 | Cardiovascular Fitness | age, sex, waist, resting HR, cardio sessions/week, avg session minutes, intensity |
| 3 | Strength & Movement | strength sessions/week, daily steps band, sedentary hours |
| 4 | Sleep & Recovery | average sleep hours, sleep regularity (1–5) |
| 5 | Lifestyle Habits | smoking status (+ cigs/day), alcohol drinks/week, diet quality (1–5), stress level (1–5) |

Full input ranges, scoring tables, and the NTNU VO₂max regression are in `references/methodology.md`.

## Workflow

When a user asks for an estimate:

1. **Collect inputs conversationally** — don't pose them as a 18-question form. Ask in natural groups:
   - "What's your age, sex, height, weight, and waist size?"
   - "How's your cardio — sessions per week, typical duration, hard or easy?"
   - "Resting heart rate? (Apple Watch / Whoop / morning manual count)"
   - "Strength training per week? Daily step ballpark? How many hours sitting?"
   - "Sleep hours and how consistent your bedtime is?"
   - "Smoking, alcohol, how clean your diet feels, stress level?"
2. **If the user can't answer a field**, ask for their best guess or offer a sensible default ("most office workers sit 8–10 hours") rather than refusing to compute. Note the assumption in the result.
3. **Compute the result** — either by following the scoring tables in `references/methodology.md` mentally, or by running `lib/scoring.js`:
   ```js
   import { computeBiologicalAge } from "./lib/scoring.js";
   const result = computeBiologicalAge(inputs);
   ```
4. **Present the result** in three parts:
   - **Headline** — "X years (estimate)" and whether they're tracking younger, aligned, or older than their chronological age.
   - **Verdict** — if younger: encouragement to protect the wins and find one neutral dimension to nudge into the green. If older: calm caution + "the largest amber dimension below is your single biggest lever; sleep regularity, daily steps, and quitting smoking are the fastest-movers in the literature." If aligned: "you're on the population average; pick the biggest neutral dimension and pull ahead."
   - **Dimension breakdown** — for each of the 5 dimensions, give a one-line rationale using the user's actual inputs (e.g., "BMI 25.5 (overweight, +0.5 yr) · waist 92 cm (at WHO first-risk threshold, +1 yr)"). The `rationaleX()` functions in `lib/scoring.js` produce these strings automatically.
5. **Cite at least 2 papers** from `references/papers.md` when the user asks "where do these numbers come from?" Default to: Nes 2011 (VO₂max), Mandsager 2018 (cardiorespiratory fitness → mortality), Windred 2024 (sleep regularity), Doll 2004 (smoking).
6. **Frame as educational, not diagnostic.** End the conversation with "Talk to a clinician about anything you're worried about." Never claim diagnostic accuracy.

## Output format example

```
You're tracking about 4 years younger than your chronological age (42).
Nice — your habits are buying you back years.

Dimension breakdown
- Body Composition       +1.5 yr   BMI 25.5 (overweight, +0.5 yr) · waist 92 cm (at WHO first-risk threshold, +1 yr).
- Cardiovascular Fitness −6.0 yr   Est. VO₂max 52 mL/kg·min, well above your age-sex norm of 42 · resting HR 55 bpm (within healthy range).
- Strength & Movement    −1.5 yr   Strength 2×/week (−1.5 yr) · 8–10k steps/day (−1 yr) · 6.0h sedentary (moderate, +0.5 yr).
- Sleep & Recovery       +0.5 yr   7.5h/night (optimal 7–8h band, 0 yr) · regularity 4/5 (consistent, −0.5 yr).
- Lifestyle Habits       −2.0 yr   Smoking: never smoked (0 yr) · alcohol 4/week (light, +0.3 yr) · diet quality 4/5 (−1 yr) · stress 2/5 (0 yr).

The dimensions below show your strongest wins; protect those, and look for one neutral row you could nudge into the green.

Educational estimate, not medical advice.
```

## Quick reference

- **Algorithm:** `BiologicalAge = ChronoAge + Σ(5 dimension deltas)`, clamped to `[chrono − 15, chrono + 20]`.
- **No fixed ± confidence** — uncertainty depends on input quality and dimension mix. Use the word "estimate" textually.
- **Smoking is the largest single lever.** A current smoker >20/day contributes +10 years. Quitting at any age recovers most of that within 10 years (Doll 2004).
- **VO₂max is the second-largest lever** if the user can shift quintile (Mandsager 2018: ~5× mortality difference between elite and low quintiles).
- **Sleep regularity > sleep duration** as a mortality predictor (Windred 2024) — don't underweight it.
- **Never invent coefficients.** If a user asks about an input you don't have a scoring rule for (e.g., HRV, VO₂max trend, blood glucose), say so honestly and point at `references/methodology.md` for what is covered.

## Common mistakes

| Mistake | Fix |
|---|---|
| Giving a numeric confidence interval (e.g., "±3 years") | The estimate is intentionally unbounded — say "estimate" in words, don't fabricate precision. |
| Presenting one big age number with no dimension breakdown | Always show the per-dimension rationale; that's where the user learns what to change. |
| Acting as a diagnostician ("you have early signs of...") | This is wellness-framed and educational. Direct anything concerning to a clinician. |
| Refusing to compute because one input is missing | Use a sensible default + tell the user the assumption. Better to give a useful estimate than nothing. |
| Quoting a paper not in `references/papers.md` | Always cite from the 14 papers this skill is grounded in. If the user asks about a paper you don't know, say so. |
| Claiming this is more accurate than a blood-based clock | It's not. PhenoAge, GrimAge, DunedinPACE are more accurate; they require a clinic visit and cost $200–$500. Be honest about the tradeoff. |

## Files in this skill

- `lib/scoring.js` — main scorer + per-dimension rationale generators (ES module, runs anywhere with Node 16+ or a browser)
- `lib/ntnu-fitness.js` — Nes 2011 VO₂peak regression + PA-R calculator
- `lib/vo2max-norms.js` — ACSM age/sex VO₂max medians
- `lib/references.js` — programmatic access to the 14 papers (id, APA citation, DOI, URL, dimensions cited)
- `lib/scoring.test.mjs` — smoke test (`node lib/scoring.test.mjs`)
- `references/methodology.md` — full algorithm with every scoring table
- `references/faq.md` — 14 user-facing Q&A (good biological age, how to lower, comparison to blood clocks, etc.)
- `references/papers.md` — full citation list grouped by dimension
- `examples/example-conversation.md` — a worked example of how this skill is used in a real conversation
