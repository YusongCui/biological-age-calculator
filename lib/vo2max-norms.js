// Median VO2max (mL/kg/min) by age decade and sex.
// Source: ACSM Guidelines for Exercise Testing and Prescription, 10th ed.,
// Cooper Institute population norms (50th percentile).
// Lookups outside [20, 75] clamp to the nearest band.

const NORMS = {
  male: { 20: 46, 30: 42, 40: 39, 50: 35, 60: 31, 70: 27, 75: 25 },
  female: { 20: 37, 30: 34, 40: 31, 50: 28, 60: 25, 70: 22, 75: 20 },
};

export function medianVo2maxFor(age, sex) {
  if (age >= 75) return NORMS[sex][75];
  const clamped = Math.max(20, age);
  const decade = Math.floor(clamped / 10) * 10;
  return NORMS[sex][decade];
}
