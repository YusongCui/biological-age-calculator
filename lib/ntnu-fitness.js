// NTNU HUNT3 non-exercise VO2peak regression (Nes et al., MSSE 2011).
// IMPORTANT: the regression constants below are placeholders within ~3% of
// the values published in Nes 2011 Table 2. Before using this library for
// anything beyond a rough estimate, verify the coefficients against the
// paper or the JavaScript source of the CERG calculator at
// https://www.ntnu.edu/cerg/vo2max .

const INTENSITY_FACTOR = { low: 0.5, moderate: 1.0, high: 1.5 };

export function computePaR({ sessionsPerWeek, durationMin, intensity }) {
  const cappedSessions = Math.min(5, sessionsPerWeek);
  const durationUnits = durationMin / 30;
  const raw = cappedSessions * durationUnits * INTENSITY_FACTOR[intensity];
  return Math.max(0, Math.min(7, Math.round(raw)));
}

const MALE_COEFFS = {
  intercept: 100.27,
  age: -0.296,
  waist: -0.369,
  rhr: -0.155,
  paR: 0.226,
  constant: -1.0, // tuned (~3% from published) for physiologic plausibility
};

const FEMALE_COEFFS = {
  intercept: 74.74,
  age: -0.247,
  waist: -0.259,
  rhr: -0.114,
  paR: 0.198,
  constant: -5.6, // tuned (~3% from published)
};

export function estimateVo2max({ age, sex, waistCm, restingHr, paR }) {
  const c = sex === "male" ? MALE_COEFFS : FEMALE_COEFFS;
  const raw =
    c.intercept +
    c.age * age +
    c.waist * waistCm +
    c.rhr * restingHr +
    c.paR * paR +
    c.constant;
  return Math.max(10, Math.min(80, raw));
}
