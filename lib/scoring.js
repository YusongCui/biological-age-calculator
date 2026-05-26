// Pure JS port of the Dorsi biological-age calculator scoring engine.
// Modular 5-dimension scorer: each dimension returns a signed-year delta
// from chronological age, and the result is the chrono age plus the sum
// of deltas, clamped to a sensible physiological window.
//
// Coefficients and category cutoffs are documented in references/methodology.md.

import { computePaR, estimateVo2max } from "./ntnu-fitness.js";
import { medianVo2maxFor } from "./vo2max-norms.js";

// ── helpers ─────────────────────────────────────────────────────────────

function bmi(heightCm, weightKg) {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

function bmiDelta(b) {
  if (b < 18.5) return 1.5;
  if (b < 20) return 0.5;
  if (b < 25) return 0;
  if (b < 27.5) return 0.5;
  if (b < 30) return 1.5;
  if (b < 35) return 3;
  return 5;
}

function bmiCategory(b) {
  if (b < 18.5) return "underweight";
  if (b < 25) return "healthy range";
  if (b < 30) return "overweight";
  if (b < 35) return "obese class I";
  return "obese class II+";
}

function waistDelta(waistCm, sex) {
  if (sex === "male") {
    if (waistCm <= 94) return 0;
    if (waistCm <= 102) return 1;
    return 2;
  }
  if (waistCm <= 80) return 0;
  if (waistCm <= 88) return 1;
  return 2;
}

function waistCategory(waistCm, sex) {
  const lower = sex === "male" ? 94 : 80;
  const upper = sex === "male" ? 102 : 88;
  if (waistCm <= lower) return "below WHO risk threshold";
  if (waistCm <= upper) return "at WHO first-risk threshold";
  return "above WHO high-risk threshold";
}

function formatContribution(delta) {
  if (delta === 0) return "0 yr";
  const sign = delta > 0 ? "+" : "−";
  return `${sign}${Math.abs(delta).toFixed(1)} yr`;
}

// ── 1. Body Composition ────────────────────────────────────────────────

export function scoreBodyComposition({ heightCm, weightKg, waistCm, sex }) {
  return bmiDelta(bmi(heightCm, weightKg)) + waistDelta(waistCm, sex);
}

export function rationaleBodyComposition({ heightCm, weightKg, waistCm, sex }) {
  const b = bmi(heightCm, weightKg);
  const bd = bmiDelta(b);
  const wd = waistDelta(waistCm, sex);
  return (
    `BMI ${b.toFixed(1)} (${bmiCategory(b)}, ${formatContribution(bd)})` +
    ` · waist ${waistCm.toFixed(0)} cm (${waistCategory(waistCm, sex)}, ${formatContribution(wd)}).`
  );
}

// ── 2. Cardiovascular Fitness ──────────────────────────────────────────

export function scoreCardioFitness(input) {
  const paR = computePaR({
    sessionsPerWeek: input.cardioSessionsPerWeek,
    durationMin: input.cardioDurationMin,
    intensity: input.cardioIntensity,
  });
  const vo2 = estimateVo2max({
    age: input.age,
    sex: input.sex,
    waistCm: input.waistCm,
    restingHr: input.restingHr,
    paR,
  });
  const norm = medianVo2maxFor(input.age, input.sex);
  const vo2Delta = -0.4 * (vo2 - norm);
  const rhrDelta = 0.15 * Math.max(0, input.restingHr - 65);
  return Math.max(-8, Math.min(7, vo2Delta + rhrDelta));
}

export function rationaleCardioFitness(input) {
  const paR = computePaR({
    sessionsPerWeek: input.cardioSessionsPerWeek,
    durationMin: input.cardioDurationMin,
    intensity: input.cardioIntensity,
  });
  const vo2 = estimateVo2max({
    age: input.age,
    sex: input.sex,
    waistCm: input.waistCm,
    restingHr: input.restingHr,
    paR,
  });
  const norm = medianVo2maxFor(input.age, input.sex);
  const gap = vo2 - norm;
  const vo2Phrase =
    gap >= 5
      ? `well above your age-sex norm of ${norm}`
      : gap >= 0
        ? `near your age-sex norm of ${norm}`
        : `${Math.abs(gap).toFixed(0)} below your age-sex norm of ${norm}`;
  const rhrPhrase =
    input.restingHr <= 65
      ? `resting HR ${input.restingHr} bpm (within healthy range)`
      : `resting HR ${input.restingHr} bpm (above 65 bpm — small penalty)`;
  return `Est. VO2max ${vo2.toFixed(0)} mL/kg·min, ${vo2Phrase} · ${rhrPhrase}.`;
}

// ── 3. Strength & Movement ─────────────────────────────────────────────

const STRENGTH_DELTA = { 0: 1, 1: -0.5, 2: -1.5, 3: -2.5 };

const STEPS_DELTA = {
  under_5k: 1.5,
  "5_to_8k": 0,
  "8_to_10k": -1,
  over_10k: -1.5,
};

const STEPS_LABEL = {
  under_5k: "<5k steps/day",
  "5_to_8k": "5–8k steps/day",
  "8_to_10k": "8–10k steps/day",
  over_10k: "10k+ steps/day",
};

function sedentaryDelta(hours) {
  if (hours < 6) return 0;
  if (hours < 8) return 0.5;
  if (hours < 10) return 1.5;
  return 3;
}

function sedentaryCategory(hours) {
  if (hours < 6) return "low";
  if (hours < 8) return "moderate";
  if (hours < 10) return "high";
  return "very high";
}

export function scoreStrengthMovement({ strengthSessionsPerWeek, dailySteps, sedentaryHours }) {
  const total =
    STRENGTH_DELTA[strengthSessionsPerWeek] +
    STEPS_DELTA[dailySteps] +
    sedentaryDelta(sedentaryHours);
  return Math.max(-5, Math.min(5.5, total));
}

export function rationaleStrengthMovement({
  strengthSessionsPerWeek,
  dailySteps,
  sedentaryHours,
}) {
  const strengthLabel = strengthSessionsPerWeek === 3 ? "3+×/week" : `${strengthSessionsPerWeek}×/week`;
  const sd = STRENGTH_DELTA[strengthSessionsPerWeek];
  const stepsD = STEPS_DELTA[dailySteps];
  const sedD = sedentaryDelta(sedentaryHours);
  return (
    `Strength ${strengthLabel} (${formatContribution(sd)}) · ${STEPS_LABEL[dailySteps]} (${formatContribution(stepsD)})` +
    ` · ${sedentaryHours.toFixed(1)}h sedentary (${sedentaryCategory(sedentaryHours)}, ${formatContribution(sedD)}).`
  );
}

// ── 4. Sleep & Recovery ────────────────────────────────────────────────

function sleepDurationDelta(hours) {
  if (hours < 5) return 3;
  if (hours < 6) return 1.5;
  if (hours < 7) return 0.5;
  if (hours <= 8) return 0;
  if (hours <= 9) return 0.5;
  if (hours <= 10) return 1.5;
  return 3;
}

function sleepDurationCategory(hours) {
  if (hours < 6) return "short";
  if (hours <= 8) return "optimal 7–8h band";
  if (hours <= 9) return "slightly long";
  return "long";
}

const REGULARITY_DELTA = { 1: 2, 2: 1, 3: 0, 4: -0.5, 5: -1.5 };
const REGULARITY_LABEL = {
  1: "chaotic",
  2: "irregular",
  3: "neutral",
  4: "consistent",
  5: "very consistent",
};

export function scoreSleepRecovery({ sleepHours, sleepRegularity }) {
  return Math.max(
    -1.5,
    Math.min(5, sleepDurationDelta(sleepHours) + REGULARITY_DELTA[sleepRegularity]),
  );
}

export function rationaleSleepRecovery({ sleepHours, sleepRegularity }) {
  const dd = sleepDurationDelta(sleepHours);
  const rd = REGULARITY_DELTA[sleepRegularity];
  return (
    `${sleepHours.toFixed(1)}h/night (${sleepDurationCategory(sleepHours)}, ${formatContribution(dd)})` +
    ` · regularity ${sleepRegularity}/5 (${REGULARITY_LABEL[sleepRegularity]}, ${formatContribution(rd)}).`
  );
}

// ── 5. Lifestyle Habits ────────────────────────────────────────────────

function smokingDelta(status, cigsPerDay) {
  if (status === "never") return 0;
  if (status === "former") return 1;
  if (cigsPerDay <= 10) return 4;
  if (cigsPerDay <= 20) return 7;
  return 10;
}

function smokingLabel(status, cigsPerDay) {
  if (status === "never") return "never smoked";
  if (status === "former") return "former smoker";
  return `current smoker, ${cigsPerDay}/day`;
}

function alcoholDelta(drinks) {
  if (drinks === 0) return 0;
  if (drinks <= 7) return 0.3;
  if (drinks <= 14) return 1.5;
  if (drinks <= 21) return 3;
  return 5;
}

function alcoholCategory(drinks) {
  if (drinks === 0) return "no intake";
  if (drinks <= 7) return "light";
  if (drinks <= 14) return "moderate";
  if (drinks <= 21) return "heavy";
  return "very heavy";
}

const DIET_DELTA = { 1: 2, 2: 1, 3: 0, 4: -1, 5: -1.5 };
const STRESS_DELTA = { 1: -0.5, 2: 0, 3: 0.5, 4: 1.5, 5: 3 };

export function scoreLifestyle({
  smokingStatus,
  smokingCigsPerDay,
  alcoholDrinksPerWeek,
  dietQuality,
  stressLevel,
}) {
  const total =
    smokingDelta(smokingStatus, smokingCigsPerDay) +
    alcoholDelta(alcoholDrinksPerWeek) +
    DIET_DELTA[dietQuality] +
    STRESS_DELTA[stressLevel];
  return Math.max(-3, Math.min(20, total));
}

export function rationaleLifestyle({
  smokingStatus,
  smokingCigsPerDay,
  alcoholDrinksPerWeek,
  dietQuality,
  stressLevel,
}) {
  const smd = smokingDelta(smokingStatus, smokingCigsPerDay);
  const ad = alcoholDelta(alcoholDrinksPerWeek);
  const dd = DIET_DELTA[dietQuality];
  const sd = STRESS_DELTA[stressLevel];
  return (
    `Smoking: ${smokingLabel(smokingStatus, smokingCigsPerDay)} (${formatContribution(smd)})` +
    ` · alcohol ${alcoholDrinksPerWeek}/week (${alcoholCategory(alcoholDrinksPerWeek)}, ${formatContribution(ad)})` +
    ` · diet quality ${dietQuality}/5 (${formatContribution(dd)}) · stress ${stressLevel}/5 (${formatContribution(sd)}).`
  );
}

// ── Aggregator ─────────────────────────────────────────────────────────

/**
 * @param {object} input — 18 self-reported inputs (see references/methodology.md)
 * @returns {{ chronoAge, bioAge, dimensions }}
 */
export function computeBiologicalAge(input) {
  const bcInput = {
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    waistCm: input.waistCm,
    sex: input.sex,
  };
  const cardioInput = {
    age: input.age,
    sex: input.sex,
    waistCm: input.waistCm,
    restingHr: input.restingHr,
    cardioSessionsPerWeek: input.cardioSessionsPerWeek,
    cardioDurationMin: input.cardioDurationMin,
    cardioIntensity: input.cardioIntensity,
  };
  const strengthInput = {
    strengthSessionsPerWeek: input.strengthSessionsPerWeek,
    dailySteps: input.dailySteps,
    sedentaryHours: input.sedentaryHours,
  };
  const sleepInput = {
    sleepHours: input.sleepHours,
    sleepRegularity: input.sleepRegularity,
  };
  const lifestyleInput = {
    smokingStatus: input.smokingStatus,
    smokingCigsPerDay: input.smokingCigsPerDay,
    alcoholDrinksPerWeek: input.alcoholDrinksPerWeek,
    dietQuality: input.dietQuality,
    stressLevel: input.stressLevel,
  };

  const bodyComp = scoreBodyComposition(bcInput);
  const cardio = scoreCardioFitness(cardioInput);
  const strength = scoreStrengthMovement(strengthInput);
  const sleep = scoreSleepRecovery(sleepInput);
  const lifestyle = scoreLifestyle(lifestyleInput);

  const totalDelta = bodyComp + cardio + strength + sleep + lifestyle;
  const rawBio = input.age + totalDelta;
  const clampedBio = Math.max(input.age - 15, Math.min(input.age + 20, rawBio));

  return {
    chronoAge: input.age,
    bioAge: Math.round(clampedBio * 10) / 10,
    dimensions: {
      bodyComposition: {
        label: "Body Composition",
        delta: bodyComp,
        rationale: rationaleBodyComposition(bcInput),
      },
      cardioFitness: {
        label: "Cardiovascular Fitness",
        delta: cardio,
        rationale: rationaleCardioFitness(cardioInput),
      },
      strengthMovement: {
        label: "Strength & Movement",
        delta: strength,
        rationale: rationaleStrengthMovement(strengthInput),
      },
      sleepRecovery: {
        label: "Sleep & Recovery",
        delta: sleep,
        rationale: rationaleSleepRecovery(sleepInput),
      },
      lifestyle: {
        label: "Lifestyle Habits",
        delta: lifestyle,
        rationale: rationaleLifestyle(lifestyleInput),
      },
    },
  };
}
