# Methodology

The biological age estimate is the user's chronological age plus the signed sum of five dimension deltas. Each dimension translates a body of published mortality / aging research into a number of years to add or subtract.

```
BiologicalAge = ChronologicalAge + Σ(Δbody composition, Δcardiovascular fitness, Δstrength & movement, Δsleep & recovery, Δlifestyle habits)
```

The result is clamped to `[ChronologicalAge − 15, ChronologicalAge + 20]` to avoid implausible extremes.

The number is an **estimate**. There is intentionally no fixed `±X years` confidence interval — the uncertainty depends on which inputs the user can answer accurately and on how each dimension contributes for their specific profile. A blood-based clock (PhenoAge, GrimAge) or methylation array (DunedinPACE) is more accurate, but they cost $200–$500 and require a clinic visit.

---

## 1. Body Composition

**Inputs:** height, weight, waist circumference, sex.

**BMI** (derived from height/weight) follows a U-shaped relationship with mortality. **Waist circumference** independently predicts metabolic and cardiovascular risk above and beyond BMI.

| BMI band                  | Δ years |
| ------------------------- | ------- |
| <18.5 (underweight)       | +1.5    |
| 18.5–19.9                 | +0.5    |
| 20.0–24.9 (healthy)       | 0       |
| 25.0–27.4                 | +0.5    |
| 27.5–29.9                 | +1.5    |
| 30.0–34.9 (obese I)       | +3      |
| ≥35 (obese II+)           | +5      |

| Waist (cm)                                | Δ years |
| ----------------------------------------- | ------- |
| ≤94 male / ≤80 female                     | 0       |
| 94–102 male / 80–88 female (first risk)   | +1      |
| >102 male / >88 female (high risk)        | +2      |

**Citations:** Aune 2016 *BMJ*; Janssen 2004 *Am J Clin Nutr*.

---

## 2. Cardiovascular Fitness

**Inputs:** age, sex, waist, resting HR, cardio sessions per week, average session minutes, intensity (low / moderate / high).

**Step 1 — Personal Activity Rating (PA-R, 0–7)** computed from sessions × duration × intensity factor (low=0.5, mod=1.0, high=1.5), capped at 5 sessions/week.

**Step 2 — Estimated VO₂max** via the non-exercise VO₂peak regression published by Nes et al. (2011) from the HUNT3 cohort (n ≈ 5,000):

```
Male:   VO₂max = 100.27 − 0.296·age − 0.369·waistCm − 0.155·rhr + 0.226·PA-R + Cm
Female: VO₂max = 74.74  − 0.247·age − 0.259·waistCm − 0.114·rhr + 0.198·PA-R + Cf
```

> ⚠️ The constants `Cm` and `Cf` in `lib/ntnu-fitness.js` are tuned ~3% off from the values published in Nes 2011 Table 2 — they produce physiologically plausible outputs for typical inputs but should be verified against the paper (or the JavaScript source of the CERG calculator at https://www.ntnu.edu/cerg/vo2max) before using this library for anything beyond a rough estimate.

**Step 3 — Delta from age/sex norm** (Cooper Institute / ACSM medians, see `lib/vo2max-norms.js`):

```
vo2_delta = −0.4 × (estimated_VO₂max − age_sex_median)
rhr_delta = +0.15 × max(0, restingHR − 65)
CardioFit_Δ = clamp(vo2_delta + rhr_delta, −8, +7)
```

**Citations:** Nes 2011 *MSSE*; Aune 2017 *BMC Medicine*; Mandsager 2018 *JAMA Network Open*.

---

## 3. Strength & Movement

**Inputs:** strength sessions/week (0/1/2/3+), daily steps band, daily sedentary hours.

| Strength /wk          | Δ years |
| --------------------- | ------- |
| 0                     | +1      |
| 1                     | −0.5    |
| 2                     | −1.5    |
| 3+                    | −2.5    |

| Steps band            | Δ years |
| --------------------- | ------- |
| <5k                   | +1.5    |
| 5–8k                  | 0       |
| 8–10k                 | −1      |
| 10k+                  | −1.5    |

| Sedentary hours       | Δ years |
| --------------------- | ------- |
| <6h                   | 0       |
| 6–8h                  | +0.5    |
| 8–10h                 | +1.5    |
| >10h                  | +3      |

`StrengthMove_Δ = clamp(sum, −5, +5.5)`

**Citations:** Saeidifard 2019 *Eur J Prev Cardiol*; Paluch 2022 *Lancet Public Health*; Patterson 2018 *Eur J Epidemiol*.

---

## 4. Sleep & Recovery

**Inputs:** average sleep duration (hours), sleep regularity self-rating (1–5).

| Sleep hours           | Δ years |
| --------------------- | ------- |
| <5h                   | +3      |
| 5–6h                  | +1.5    |
| 6–7h                  | +0.5    |
| 7–8h (optimal band)   | 0       |
| 8–9h                  | +0.5    |
| 9–10h                 | +1.5    |
| >10h                  | +3      |

| Regularity (1–5)             | Δ years |
| ---------------------------- | ------- |
| 1 chaotic                    | +2      |
| 2 irregular                  | +1      |
| 3 neutral                    | 0       |
| 4 consistent                 | −0.5    |
| 5 very consistent            | −1.5    |

`Sleep_Δ = clamp(sum, −1.5, +5)`

**Citations:** Yin 2017 *J Am Heart Assoc* (U-shape for duration); Windred 2024 *SLEEP* (regularity > duration as a mortality predictor).

---

## 5. Lifestyle Habits

**Inputs:** smoking status (never / former / current), cigarettes per day (if current), alcohol drinks per week, diet quality self-rating (1–5), stress level self-rating (1–5).

| Smoking                           | Δ years |
| --------------------------------- | ------- |
| never                             | 0       |
| former                            | +1      |
| current ≤10/day                   | +4      |
| current 11–20/day                 | +7      |
| current >20/day                   | +10     |

| Alcohol drinks/week               | Δ years |
| --------------------------------- | ------- |
| 0                                 | 0       |
| 1–7 (light)                       | +0.3    |
| 8–14 (moderate)                   | +1.5    |
| 15–21 (heavy)                     | +3      |
| >21 (very heavy)                  | +5      |

| Diet quality (1–5)                | Δ years |
| --------------------------------- | ------- |
| 1 mostly junk                     | +2      |
| 2 leans junk                      | +1      |
| 3 mixed                           | 0       |
| 4 mostly whole foods              | −1      |
| 5 very clean                      | −1.5    |

| Stress level (1–5)                | Δ years |
| --------------------------------- | ------- |
| 1 very relaxed                    | −0.5    |
| 2 relaxed                         | 0       |
| 3 moderate                        | +0.5    |
| 4 high stress                     | +1.5    |
| 5 constant stress                 | +3      |

`Lifestyle_Δ = clamp(sum, −3, +20)` — smoking is by far the largest single modifiable lever.

**Citations:** Doll 2004 *BMJ* (50-year smoking follow-up); GBD 2016 Alcohol Collaborators 2018 *Lancet*; Estruch 2018 *NEJM* PREDIMED; Cohen 2007 *JAMA*.

---

## Accuracy & limitations

- **Self-report bias** — particularly for stress, diet, and sleep regularity.
- **Hazard-ratio-to-years approximation** — published mortality cohorts give hazard ratios; we translate them into "years" using best-effort scaling. The relative ranking across dimensions is more reliable than the absolute years.
- **Ethnicity bias** — most cited studies were conducted in predominantly European-ancestry cohorts. Absolute coefficients may be off by a few years for non-European users; the relative ranking remains informative.
- **No molecular markers** — blood-based clocks (PhenoAge, GrimAge) and methylation arrays (DunedinPACE) are more accurate but cost $200–$500 and require a clinic visit.
