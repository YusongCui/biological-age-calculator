// Smoke-test the JS port. Run with: node lib/scoring.test.mjs
import { computeBiologicalAge } from "./scoring.js";

const cases = [
  {
    name: "healthy 40-yo male, mostly clean profile",
    input: {
      age: 40,
      sex: "male",
      heightCm: 178,
      weightKg: 75,
      waistCm: 85,
      restingHr: 58,
      cardioSessionsPerWeek: 4,
      cardioDurationMin: 45,
      cardioIntensity: "moderate",
      strengthSessionsPerWeek: 2,
      dailySteps: "8_to_10k",
      sedentaryHours: 6,
      sleepHours: 7.5,
      sleepRegularity: 4,
      smokingStatus: "never",
      smokingCigsPerDay: 0,
      alcoholDrinksPerWeek: 3,
      dietQuality: 4,
      stressLevel: 2,
    },
    expect: (r) => r.bioAge < 40 && r.chronoAge === 40,
  },
  {
    name: "heavy-smoker 40-yo male, unfit",
    input: {
      age: 40,
      sex: "male",
      heightCm: 178,
      weightKg: 95,
      waistCm: 110,
      restingHr: 85,
      cardioSessionsPerWeek: 0,
      cardioDurationMin: 0,
      cardioIntensity: "low",
      strengthSessionsPerWeek: 0,
      dailySteps: "under_5k",
      sedentaryHours: 11,
      sleepHours: 5,
      sleepRegularity: 1,
      smokingStatus: "current",
      smokingCigsPerDay: 20,
      alcoholDrinksPerWeek: 25,
      dietQuality: 1,
      stressLevel: 5,
    },
    expect: (r) => r.bioAge > 40 && r.bioAge <= 60,
  },
  {
    name: "all 5 dimensions populated with label + delta + rationale",
    input: {
      age: 40,
      sex: "female",
      heightCm: 165,
      weightKg: 60,
      waistCm: 75,
      restingHr: 60,
      cardioSessionsPerWeek: 3,
      cardioDurationMin: 30,
      cardioIntensity: "moderate",
      strengthSessionsPerWeek: 2,
      dailySteps: "8_to_10k",
      sedentaryHours: 7,
      sleepHours: 7.5,
      sleepRegularity: 4,
      smokingStatus: "never",
      smokingCigsPerDay: 0,
      alcoholDrinksPerWeek: 2,
      dietQuality: 4,
      stressLevel: 2,
    },
    expect: (r) =>
      Object.values(r.dimensions).every(
        (d) => typeof d.delta === "number" && d.label.length > 0 && d.rationale.length > 0,
      ),
  },
];

let pass = 0;
let fail = 0;
for (const { name, input, expect } of cases) {
  const result = computeBiologicalAge(input);
  const ok = expect(result);
  if (ok) {
    pass += 1;
    console.log(`✓ ${name} — bioAge=${result.bioAge} chronoAge=${result.chronoAge}`);
  } else {
    fail += 1;
    console.log(`✗ ${name}`);
    console.log(JSON.stringify(result, null, 2));
  }
}
console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
