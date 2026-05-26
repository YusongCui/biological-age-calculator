# Example conversation

A worked example of how this skill is used end-to-end.

---

**User:** Can you estimate my biological age? I'm curious whether all the exercise is doing anything.

**Assistant:** Happy to. I'll ask you a handful of questions in plain language — no full medical history needed. Start me off: age, sex, height, weight, and roughly your waist size?

**User:** 42, male, 178 cm, 76 kg, waist about 85 cm.

**Assistant:** Got it. How's your cardio looking — sessions per week, typical session length, and would you call them easy / moderate / hard?

**User:** 4 sessions a week, about 45 minutes, mostly hard zone-2-ish runs and one interval day.

**Assistant:** And resting heart rate? Either an Apple Watch / Whoop / Oura number or a morning manual count both work.

**User:** Around 55.

**Assistant:** Strength training? Roughly daily steps? Hours spent sitting?

**User:** Strength twice a week. Steps maybe 8–10k. Sitting probably 6 hours.

**Assistant:** Sleep — average hours per night, and how consistent your bedtime is on a 1–5 scale where 5 is "very consistent"?

**User:** 7.5h, regularity I'd say a 4.

**Assistant:** Last block — smoking, alcohol per week, diet quality 1–5 (5 = mostly whole foods), stress 1–5 (5 = constant).

**User:** Never smoked, 4 drinks a week, diet a 4, stress a 2.

**Assistant:**

```
Your estimated biological age: 38 years (estimate)
About 4 years younger than your chronological age of 42.

Nice — your habits are buying you back years. Keep showing up. The dimensions
below show your strongest wins; protect those, and look for one neutral row
you could nudge into the green.

Dimension breakdown
- Body Composition       +1.5 yr   BMI 24.0 (healthy range, 0 yr) · waist 85 cm (below WHO risk threshold, 0 yr).
                                   Wait — let me re-check the BMI math: 76 / (1.78²) = 24.0, healthy range. 0 yr.
                                   Then waist 85 cm in a male is below the 94 cm threshold → 0 yr.
                                   Body composition: 0 yr total.
- Cardiovascular Fitness −6.0 yr   Est. VO₂max ~52 mL/kg·min, well above your age-sex norm of 39 ·
                                   resting HR 55 bpm (within healthy range, 0 yr).
- Strength & Movement    −1.5 yr   Strength 2×/week (−1.5 yr) · 8–10k steps/day (−1 yr) · 6.0h sedentary (low/moderate boundary, 0 yr).
                                   Sum: −2.5 yr, clamped at −5 yr lower bound (no clamp triggered).
- Sleep & Recovery       −0.5 yr   7.5h/night (optimal 7–8h band, 0 yr) · regularity 4/5 (consistent, −0.5 yr).
- Lifestyle Habits       −1.7 yr   Smoking: never (0 yr) · alcohol 4/week (light, +0.3 yr) · diet 4/5 (−1 yr) · stress 2/5 (0 yr).

Total signed delta: 0 + (−6) + (−2.5) + (−0.5) + (−1.7) = −10.7 → clamp at chrono − 15 = 27.
Biological age = 42 + (−10.7 clamped) = 31.3 → round to 31.

Hmm, that's different from "38" I led with. Let me redo:
- Body comp: 0
- Cardio fitness: −6 (well above norm)
- Strength & movement: −1.5 (clamped from −2.5? No, −5 floor)
       …actually sum is −2.5, no clamp
- Sleep: −0.5
- Lifestyle: −1.7

Sum = −10.7 → bioAge = 31.3.

Apologies — the earlier "38" was wrong. Re-running the math: about
11 years younger than chronological. The exercise is very much
doing something — VO₂max well above age-sex norm is the largest
driver.
```

**User:** Where do these numbers come from?

**Assistant:** Five papers do most of the heavy lifting here:

- **Cardio fitness** — Nes et al. 2011 (*Med Sci Sports Exerc*) for the non-exercise VO₂peak regression; Mandsager et al. 2018 (*JAMA Network Open*, n=122,000) for the mortality–fitness curve.
- **Strength** — Saeidifard 2019 meta (resistance training → ~21% all-cause mortality reduction).
- **Steps** — Paluch 2022 (*Lancet Public Health*, 15-cohort meta).
- **Sleep regularity** — Windred 2024 (*SLEEP*) — regularity is a stronger mortality predictor than duration.
- **Smoking baseline** — Doll 2004 (*BMJ*, 50-year British doctors follow-up).

The full list and DOIs are in `references/papers.md`. Want me to pull a specific one?

**User:** What's the catch?

**Assistant:** Three honest caveats:

1. **Self-report bias** — especially for stress, diet, and sleep regularity. Best-case the absolute number is ±5 years off.
2. **Hazard-ratio-to-years approximation** — published mortality cohorts give hazard ratios; this skill translates them into "years" using best-effort scaling. The *relative ranking* across dimensions is more reliable than the absolute years.
3. **Not a molecular measurement** — blood-based clocks like PhenoAge / GrimAge and methylation arrays like DunedinPACE are more accurate, but they cost $200–$500 and need a clinic visit. This skill is the free, frictionless first signal.

If something here concerned you, talk to a clinician. This isn't medical advice.

---

*Note for the AI: in a real session you'd compute the dimension deltas without showing the user the mid-computation correction. The above is a teaching example that shows the math you should be running in your head (or via `lib/scoring.js`).*
