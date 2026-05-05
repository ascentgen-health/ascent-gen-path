// GQ Score — Ascentgen v0.2 Final Spec
// Weights: Temp 35%, Pulse 35%, Stability 30%
// Closeness thresholds per product spec doc
// All scoring done in Celsius internally.

export function fToC(f) {
  return ((f - 32) * 5) / 9;
}

export function cToF(c) {
  return (c * 9) / 5 + 32;
}

export function formatTemp(f, unit = "F") {
  if (unit === "C") return `${fToC(f).toFixed(1)}°C`;
  return `${f.toFixed(1)}°F`;
}

// Targets
const TARGET_WAKING_TEMP_C   = 36.6;
const TARGET_POSTMEAL_TEMP_C = 37.0;
const TARGET_WAKING_PULSE    = 75;
const TARGET_POSTMEAL_PULSE  = 82;

// --- Closeness ---

// Temp: ±0.2°C → 1.0; ≥0.9°C → 0.0; linear between
function tempCloseness(avgC, targetC) {
  if (avgC == null) return null;
  const delta = Math.abs(avgC - targetC);
  if (delta <= 0.2) return 1.0;
  if (delta >= 0.9) return 0.0;
  return 1.0 - (delta - 0.2) / (0.9 - 0.2);
}

// Pulse: ±3 bpm → 1.0; ≥20 bpm → 0.0; linear between
function pulseCloseness(avgBpm, targetBpm) {
  if (avgBpm == null) return null;
  const delta = Math.abs(avgBpm - targetBpm);
  if (delta <= 3) return 1.0;
  if (delta >= 20) return 0.0;
  return 1.0 - (delta - 3) / (20 - 3);
}

// --- Stability ---

function stdDev(values) {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
  return Math.sqrt(variance);
}

// Temp stability: SD ≤ 0.15°C → 1.0; SD ≥ 0.6°C → 0.0; linear between
function tempStabilityScore(valuesC) {
  if (valuesC.length < 2) return 0.5;
  const sd = stdDev(valuesC);
  if (sd <= 0.15) return 1.0;
  if (sd >= 0.6) return 0.0;
  return 1.0 - (sd - 0.15) / (0.6 - 0.15);
}

// Pulse stability: SD ≤ 3 bpm → 1.0; SD ≥ 12 bpm → 0.0; linear between
function pulseStabilityScore(values) {
  if (values.length < 2) return 0.5;
  const sd = stdDev(values);
  if (sd <= 3) return 1.0;
  if (sd >= 12) return 0.0;
  return 1.0 - (sd - 3) / (12 - 3);
}

const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

// --- Main GQ calculation ---
export function calculateGQ(readings, windowDays = 14) {
  if (!readings || readings.length === 0) return null;

  const sorted = [...readings]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-windowDays);

  if (sorted.length < 7) {
    return { gq: null, band: null, pattern: null, daysLogged: sorted.length, needsMoreData: true };
  }

  const wakingTempsC   = sorted.filter(r => r.waking_temp != null).map(r => fToC(r.waking_temp));
  const postmealTempsC = sorted.filter(r => r.postmeal_temp != null).map(r => fToC(r.postmeal_temp));
  const wakingPulses   = sorted.filter(r => r.waking_pulse != null).map(r => r.waking_pulse);
  const postmealPulses = sorted.filter(r => r.postmeal_pulse != null).map(r => r.postmeal_pulse);

  const avgWakingTempC   = avg(wakingTempsC);
  const avgPostmealTempC = avg(postmealTempsC);
  const avgWakingPulse   = avg(wakingPulses);
  const avgPostmealPulse = avg(postmealPulses);

  // Closeness scores
  const STw = tempCloseness(avgWakingTempC, TARGET_WAKING_TEMP_C)    ?? 0;
  const STp = tempCloseness(avgPostmealTempC, TARGET_POSTMEAL_TEMP_C) ?? 0;
  const SPw = pulseCloseness(avgWakingPulse, TARGET_WAKING_PULSE)    ?? 0;
  const SPp = pulseCloseness(avgPostmealPulse, TARGET_POSTMEAL_PULSE) ?? 0;

  const TempScore  = (STw + STp) / 2;
  const PulseScore = (SPw + SPp) / 2;

  // Stability scores
  const StabilityScore = (
    tempStabilityScore(wakingTempsC) +
    tempStabilityScore(postmealTempsC) +
    pulseStabilityScore(wakingPulses) +
    pulseStabilityScore(postmealPulses)
  ) / 4;

  // Final GQ: 35% temp + 35% pulse + 30% stability
  const rawGQ = 100 * (0.35 * TempScore + 0.35 * PulseScore + 0.30 * StabilityScore);
  const gq = Math.max(0, Math.min(100, Math.round(rawGQ)));

  // Tiers
  let band;
  if (gq >= 90) band = "Ascending";
  else if (gq >= 70) band = "Kindling";
  else band = "Dormant";

  // Pattern
  const pulseSD = stdDev([...wakingPulses, ...postmealPulses]);
  const avgCombinedPulse = avg([...wakingPulses, ...postmealPulses]);
  const isHotButWired =
    band !== "Ascending" &&
    (avgCombinedPulse > 90 || pulseSD > 12);

  let pattern;
  if (band === "Ascending") pattern = "Warm & Steady";
  else if (isHotButWired) pattern = "Hot but Wired";
  else if (band === "Kindling") pattern = "Kindling";
  else pattern = "Cold & Slow";

  return {
    gq,
    band,
    pattern,
    daysLogged: sorted.length,
    needsMoreData: false,
    avgWakingTemp:   avgWakingTempC   != null ? cToF(avgWakingTempC)   : null,
    avgPostmealTemp: avgPostmealTempC != null ? cToF(avgPostmealTempC) : null,
    avgWakingPulse,
    avgPostmealPulse,
    recentReadings: sorted,
  };
}

export const BAND_COLORS = {
  Dormant:   { bg: "rgba(120,30,30,0.3)",   text: "#E07070", border: "rgba(200,80,80,0.4)" },
  Kindling:  { bg: "rgba(180,110,20,0.25)", text: "#E4A83C", border: "rgba(228,168,60,0.4)" },
  Ascending: { bg: "rgba(120,160,80,0.2)",  text: "#7AAE7A", border: "rgba(122,174,122,0.4)" },
};

export const BAND_DESCRIPTIONS = {
  Dormant:
    "Colder and/or unstable readings suggest the Dormant band — generative energy is low or scattered, and stress chemistry tends to dominate. This is where food, sleep, and gentle structure do the most good.",
  Kindling:
    "You're warming up and getting more stable. This is the Kindling band, where consistent routines and small, reversible changes help the fire take and hold.",
  Ascending:
    "You're spending most of your time in a warm & steady pattern. This is Ascending: heat and pulse supporting real regeneration.",
};

export function getTodayTag(reading) {
  if (!reading) return null;
  const { waking_temp, postmeal_temp, waking_pulse, postmeal_pulse } = reading;
  const hasTemp  = waking_temp  != null || postmeal_temp  != null;
  const hasPulse = waking_pulse != null || postmeal_pulse != null;
  if (!hasTemp && !hasPulse) return null;

  const avgPulse = avg([waking_pulse, postmeal_pulse].filter(v => v != null));
  const avgTempF = avg([waking_temp, postmeal_temp].filter(v => v != null));
  const avgTempC = avgTempF != null ? fToC(avgTempF) : null;

  const tempWarm       = avgTempC != null && avgTempC >= 36.4;
  const pulseHigh      = avgPulse != null && avgPulse > 90;
  const pulseCalmEnough = avgPulse != null && avgPulse >= 65 && avgPulse <= 90;

  if (tempWarm && pulseCalmEnough) return "Warm & Steady";
  if (pulseHigh) return "Hot but Wired";
  return "Cold & Slow";
}

export const PATTERN_DESCRIPTIONS = {
  "Cold & Slow":
    "Colder temps, flatter response to meals, and lower pulse suggest a Cold & Slow pattern — a Dormant band where generative energy hasn't lit up yet.",
  "Hot but Wired":
    "Temps can look fine, but a high, erratic pulse and wired feeling often mean mis-fired energy — a stress-driven blend of Dormant and early Kindling, more alarm than ascent.",
  "Warm & Steady":
    "Warm, steady temps and a calm pulse suggest a Warm & Steady pattern — the Ascending band where generative energy is supporting repair and life.",
};