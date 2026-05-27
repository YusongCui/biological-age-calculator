# biological-age-calculator

A portable AI skill that estimates a user's **biological age** from 18 self-reported lifestyle inputs (height, weight, waist, resting heart rate, cardio habits, strength training, daily steps, sedentary time, sleep duration and regularity, smoking, alcohol, diet, stress) — grounded in 14 peer-reviewed cohort studies.

Works with **[Claude Code](https://docs.claude.com/en/docs/claude-code)** and **[Codex CLI](https://github.com/openai/codex)** as a drop-in skill. Also usable as a plain JavaScript module from any Node.js / browser environment.

**Related:**
- 🧮 **Try the live web calculator (free, no signup):** [dorsi.ai/biological-age-calculator](https://dorsi.ai/biological-age-calculator)
- 📖 **How biological age is actually calculated** — the science deep-dive: [dorsi.ai/blog/how-biological-age-is-calculated](https://dorsi.ai/blog/how-biological-age-is-calculated)
- 📣 **Why we built this** — the launch post: [dorsi.ai/blog/free-biological-age-calculator](https://dorsi.ai/blog/free-biological-age-calculator)
- 🏠 **Dorsi** — adaptive Apple Watch training companion: [dorsi.ai](https://dorsi.ai)

> Educational estimate, not medical advice.

---

## Why

A blood-based biological-age test (PhenoAge, GrimAge, DunedinPACE) costs $200–$500 and requires a clinic visit. Most users will never take one. This skill gives an AI assistant the algorithm and citations to produce a free, defensible estimate in 2 minutes of conversation — with a per-dimension breakdown so the user can see *which* lifestyle factor is the biggest lever for them, not just a single age number.

What's covered:

| Dimension | What it measures | Key paper |
|---|---|---|
| Body Composition | BMI + waist circumference vs. WHO thresholds | Aune 2016 *BMJ* |
| Cardiovascular Fitness | Non-exercise VO₂max regression vs. age/sex norms | Nes 2011 *MSSE* |
| Strength & Movement | Strength sessions, daily steps, sedentary time | Saeidifard 2019, Paluch 2022, Patterson 2018 |
| Sleep & Recovery | Duration U-shape + bedtime regularity | Yin 2017, Windred 2024 |
| Lifestyle Habits | Smoking, alcohol, diet quality, stress | Doll 2004, GBD 2018, Estruch 2018, Cohen 2007 |

Full algorithm in [`references/methodology.md`](references/methodology.md). All 14 papers in [`references/papers.md`](references/papers.md).

---

## Install

### Claude Code

Personal install (available across all your projects):

```bash
git clone https://github.com/YOUR-FORK/biological-age-calculator.git \
  ~/.claude/skills/biological-age-calculator
```

Project install (skill only loads when working in this repo):

```bash
git clone https://github.com/YOUR-FORK/biological-age-calculator.git \
  .claude/skills/biological-age-calculator
```

Restart Claude Code (or open a new conversation). The skill should appear in the available-skills list and auto-trigger when a user mentions biological age.

### Codex CLI

```bash
git clone https://github.com/YOUR-FORK/biological-age-calculator.git \
  ~/.agents/skills/biological-age-calculator
```

Codex auto-discovers skills under `~/.agents/skills/` on startup. See the [official spec](https://agentskills.io/specification) for full details.

### Anywhere else (Gemini CLI, custom agents, plain Node)

The skill is just a directory with a `SKILL.md` and a few `.js` files. Point your agent's skill loader at the directory, or import the library directly:

```js
import { computeBiologicalAge } from "biological-age-calculator/lib/scoring.js";

const result = computeBiologicalAge({
  age: 42, sex: "male", heightCm: 178, weightKg: 76, waistCm: 85,
  restingHr: 55,
  cardioSessionsPerWeek: 4, cardioDurationMin: 45, cardioIntensity: "high",
  strengthSessionsPerWeek: 2, dailySteps: "8_to_10k", sedentaryHours: 6,
  sleepHours: 7.5, sleepRegularity: 4,
  smokingStatus: "never", smokingCigsPerDay: 0,
  alcoholDrinksPerWeek: 4, dietQuality: 4, stressLevel: 2,
});

console.log(result);
// { chronoAge: 42, bioAge: 31.3, dimensions: { … } }
```

---

## Usage

Once installed, an AI assistant with this skill loaded will recognize prompts like:

- "What's my biological age?"
- "Am I aging faster than my real age?"
- "How does my lifestyle compare to InsideTracker or GrimAge?"
- "How can I lower my biological age?"

It'll ask 18 questions in conversational groups, compute the estimate using [`lib/scoring.js`](lib/scoring.js), and return a single age number plus a per-dimension breakdown explaining where each `±X years` comes from. See [`examples/example-conversation.md`](examples/example-conversation.md) for a worked example.

---

## What's in the box

```
biological-age-calculator/
├── README.md                    ← you are here
├── SKILL.md                     ← the AI-facing skill spec (frontmatter + workflow)
├── LICENSE
├── package.json
├── lib/
│   ├── scoring.js               ← main scorer + per-dimension rationale generators
│   ├── ntnu-fitness.js          ← Nes 2011 VO₂peak regression + PA-R helper
│   ├── vo2max-norms.js          ← ACSM age/sex VO₂max medians
│   ├── references.js            ← 14 papers (id, APA, DOI, URL, dimensions cited)
│   └── scoring.test.mjs         ← smoke test
├── references/
│   ├── methodology.md           ← every scoring table + the NTNU regression
│   ├── faq.md                   ← 14 user-facing Q&A
│   └── papers.md                ← full citation list grouped by dimension
└── examples/
    └── example-conversation.md  ← worked example
```

---

## Verify the JS port

```bash
node lib/scoring.test.mjs
```

You should see `3 passed, 0 failed`. (Three scenarios: healthy 40-yo male, heavy-smoker unfit 40-yo male, dimension-shape sanity check.)

---

## Caveats

- **Self-report bias.** Best-case the absolute number is ±5 years off — particularly for stress, diet, and sleep regularity. The *relative ranking* across dimensions is more reliable than the absolute years.
- **Hazard-ratio → years approximation.** Cohort studies give hazard ratios; this skill translates them into "years" using best-effort scaling. The per-dimension deltas are calibrated for typical inputs but won't have the precision of a published clock.
- **NTNU regression coefficients are tuned.** The two `constant` terms in [`lib/ntnu-fitness.js`](lib/ntnu-fitness.js) are within ~3% of the values published in Nes 2011 Table 2 — adjusted slightly so the formula produces physiologically plausible VO₂max for typical inputs. **Verify against the paper** (or the [CERG calculator's JavaScript source](https://www.ntnu.edu/cerg/vo2max)) before using this for anything beyond a rough estimate.
- **Ethnicity bias.** Most cited studies were conducted in predominantly European-ancestry cohorts. Absolute coefficients may be off by a few years for non-European users; the relative ranking remains informative.
- **Not a molecular measurement.** Blood-based clocks (PhenoAge, GrimAge) and methylation arrays (DunedinPACE) are more accurate. They cost $200–$500 and require a clinic visit. This skill is the free, frictionless first signal — complementary, not a replacement.

---

## Contributing

PRs welcome. If you're rebalancing a scoring table, please:

1. Cite the paper that justifies the change in the PR description.
2. Update [`references/methodology.md`](references/methodology.md) so the scoring table matches the code.
3. Run `node lib/scoring.test.mjs` to confirm the smoke tests still pass.
4. Bump the version in `package.json`.

If you're adding a new dimension or input, consider whether the input is something a user can self-report in <15 seconds with reasonable accuracy. The skill's design constraint is "2-minute conversation, no clinic visit."

---

## Credits

Algorithm extracted from the [Dorsi free biological age calculator](https://dorsi.ai/biological-age-calculator). The scoring tables are an opinionated synthesis of the cited literature, not a direct port of any single published clock. See the [research deep-dive](https://dorsi.ai/blog/how-biological-age-is-calculated) for how this fits into the broader biological-age field (Horvath, PhenoAge, GrimAge, DunedinPACE, and the consumer products built on top of them) and the [launch post](https://dorsi.ai/blog/free-biological-age-calculator) for our design choices.

Dorsi itself is an adaptive Apple Watch training companion that uses some of the same physiology signals (HRV, sleep, resting HR, VO₂max) to decide *today's* workout — see [dorsi.ai](https://dorsi.ai).

## License

MIT — see [LICENSE](LICENSE).
