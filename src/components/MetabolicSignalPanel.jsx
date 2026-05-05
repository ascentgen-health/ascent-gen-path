import { useState } from 'react';
import { Flame, ChevronDown } from 'lucide-react';
import { fToC } from '@/lib/gq';

const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;

function cRiseToF(cDelta) {
  return (cDelta * 9) / 5;
}

function getThyroidSignal(readings) {
  if (!readings || readings.length < 3) return null;

  const wakingTempsC   = readings.filter(r => r.waking_temp != null).map(r => fToC(r.waking_temp));
  const postmealTempsC = readings.filter(r => r.postmeal_temp != null).map(r => fToC(r.postmeal_temp));

  const avgWaking   = avg(wakingTempsC);
  const avgPostmeal = avg(postmealTempsC);

  if (avgWaking == null) return null;

  const avgWakingF   = (avgWaking * 9/5 + 32).toFixed(1);
  const avgPostmealF = avgPostmeal != null ? (avgPostmeal * 9/5 + 32).toFixed(1) : null;

  if (avgWaking >= 36.5 && (avgPostmeal == null || avgPostmeal >= 36.9)) {
    return {
      level: 'strong',
      color: '#7AAE7A',
      label: 'Strong',
      detail: `Average waking temperature is ${avgWakingF}°F, in the warm range. Your thyroid appears to be generating adequate heat at rest.`,
    };
  }

  if (avgWaking >= 36.1) {
    const postmealRise  = avgPostmeal != null ? avgPostmeal - avgWaking : null;
    const postmealRiseF = postmealRise != null ? Math.abs(cRiseToF(postmealRise)).toFixed(1) : null;
    if (postmealRise != null && postmealRise < 0.2) {
      const direction = postmealRise < 0 ? 'falls' : 'rises only';
      return {
        level: 'blunted',
        color: '#E4A83C',
        label: 'Blunted response',
        detail: `Waking temp averages ${avgWakingF}°F but post-meal temperature ${direction} ${postmealRiseF}°F on average. A weak or falling post-meal response suggests your metabolism is not using food to generate heat, which is common when oxidative capacity is low.`,
      };
    }
    return {
      level: 'building',
      color: '#E4A83C',
      label: 'Building',
      detail: `Waking temperature averages ${avgWakingF}°F, in the lower-warm range. Thyroid output appears to be building but not yet consistent. Regular meals, adequate protein, and reducing fasting windows are the primary levers.`,
    };
  }

  return {
    level: 'suppressed',
    color: '#E07070',
    label: 'Suppressed',
    detail: `Average waking temperature is ${avgWakingF}°F, consistently below the warm range. Your cells are not generating adequate heat at rest, which affects energy, repair, and hormone production downstream.`,
  };
}

function getStressPattern(readings) {
  if (!readings || readings.length < 3) return null;

  const wakingPulses   = readings.filter(r => r.waking_pulse != null).map(r => r.waking_pulse);
  const postmealPulses = readings.filter(r => r.postmeal_pulse != null).map(r => r.postmeal_pulse);
  const wakingTempsC   = readings.filter(r => r.waking_temp != null).map(r => fToC(r.waking_temp));

  const avgWakingPulse = avg(wakingPulses);
  const avgWakingTemp  = avg(wakingTempsC);

  if (avgWakingPulse == null) return null;

  const avgWakingTempF = avgWakingTemp != null ? (avgWakingTemp * 9/5 + 32).toFixed(1) : null;

  const allPulses  = [...wakingPulses, ...postmealPulses];
  const meanPulse  = avg(allPulses);
  const variance   = allPulses.length > 1
    ? allPulses.reduce((a, b) => a + Math.pow(b - meanPulse, 2), 0) / allPulses.length
    : 0;
  const sd = Math.sqrt(variance);

  if (avgWakingPulse > 85 && avgWakingTemp != null && avgWakingTemp < 36.4) {
    return {
      level: 'dominant',
      color: '#E07070',
      label: 'Stress dominant',
      detail: `Pulse averaging ${Math.round(avgWakingPulse)} bpm with waking temps at ${avgWakingTempF}°F is a classic adrenaline pattern. When cellular energy output is low, stress hormones compensate by raising pulse while keeping temperatures cold. Regular meals, salt, and reducing fasting windows are first steps.`,
    };
  }

  if (sd > 10 || avgWakingPulse > 90) {
    return {
      level: 'elevated',
      color: '#E4A83C',
      label: 'Elevated',
      detail: `Pulse is running ${Math.round(avgWakingPulse)} bpm on average or varying significantly day to day. Erratic or high pulse often reflects adrenal compensation. Sleep, meal timing, and carbohydrate intake are the main levers.`,
    };
  }

  if (avgWakingPulse >= 65 && avgWakingPulse <= 85) {
    return {
      level: 'calm',
      color: '#7AAE7A',
      label: 'Calm',
      detail: `Pulse averaging ${Math.round(avgWakingPulse)} bpm, in a healthy, calm range. Adrenal load appears low and your body is not relying heavily on stress hormones to maintain function.`,
    };
  }

  return {
    level: 'low',
    color: '#E4A83C',
    label: 'Low',
    detail: `Resting pulse averaging ${Math.round(avgWakingPulse)} bpm. In a bioenergetic context, a very low pulse alongside cold temperatures can indicate a sluggish metabolic rate rather than athletic efficiency.`,
  };
}

function getMetabolicResponse(readings) {
  if (!readings || readings.length < 3) return null;

  const withBoth = readings.filter(r => r.waking_temp != null && r.postmeal_temp != null);
  if (withBoth.length < 3) return null;

  const risesC   = withBoth.map(r => fToC(r.postmeal_temp) - fToC(r.waking_temp));
  const avgRiseC = avg(risesC);
  const avgRiseF = cRiseToF(avgRiseC);
  const absF     = Math.abs(avgRiseF).toFixed(1);
  const display  = avgRiseF >= 0 ? `rises ${absF}°F` : `drops ${absF}°F`;

  if (avgRiseC >= 0.4) {
    return {
      level: 'strong',
      color: '#7AAE7A',
      label: 'Strong',
      detail: `Temperature ${display} after meals on average. A clear post-meal rise shows your metabolism is oxidizing food efficiently and generating heat, a hallmark of good cellular energy output.`,
    };
  }

  if (avgRiseC >= 0.15) {
    return {
      level: 'moderate',
      color: '#E4A83C',
      label: 'Moderate',
      detail: `Temperature ${display} after meals on average. Some metabolic response is present but not yet robust. Meal composition matters: protein, carbohydrate, and saturated fat together tend to produce the strongest post-meal rise.`,
    };
  }

  return {
    level: 'blunted',
    color: '#E07070',
    label: 'Blunted',
    detail: `Post-meal temperature ${display} from waking temperature on average. A flat or falling response suggests your metabolism is not generating heat from food. This is common when oxidative capacity is low, cortisol is high, or meals lack sufficient pro-metabolic nutrients.`,
  };
}

const SignalRow = ({ label, signal }) => {
  const [open, setOpen] = useState(false);
  if (!signal) return null;

  return (
    <div style={{ borderBottom: '1px solid var(--line)' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-3 transition-all text-left"
        style={{ backgroundColor: 'transparent' }}
      >
        <span className="font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text3)' }}>
          {label}
        </span>
        <div className="flex items-center gap-2 shrink-0 ml-3">
          <span
            className="font-jost text-xs tracking-wider uppercase px-2 py-0.5 rounded"
            style={{
              color: signal.color,
              backgroundColor: `${signal.color}18`,
              border: `1px solid ${signal.color}44`,
            }}
          >
            {signal.label}
          </span>
          <ChevronDown
            size={13}
            style={{
              color: 'var(--text3)',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
              flexShrink: 0,
            }}
          />
        </div>
      </button>

      {open && (
        <p className="font-jost text-sm leading-relaxed pb-3" style={{ color: 'var(--text2)' }}>
          {signal.detail}
        </p>
      )}
    </div>
  );
};

export default function MetabolicSignalPanel({ readings }) {
  if (!readings || readings.length < 3) return null;

  const recent = [...readings]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-14);

  const thyroid   = getThyroidSignal(recent);
  const stress    = getStressPattern(recent);
  const metabolic = getMetabolicResponse(recent);

  if (!thyroid && !stress && !metabolic) return null;

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}
    >
      <div className="px-6 pt-5 pb-3 flex items-center gap-2" style={{ borderBottom: '1px solid var(--line)' }}>
        <Flame size={14} style={{ color: '#C8841A', flexShrink: 0 }} />
        <div>
          <h3 className="font-cinzel text-sm tracking-widest uppercase" style={{ color: 'var(--text)' }}>
            Generative Signal
          </h3>
          <p className="font-jost text-xs mt-1" style={{ color: 'var(--text3)' }}>
            What your readings suggest about thyroid output, adrenal load, and metabolic response to food.
          </p>
        </div>
      </div>

      <div className="px-6">
        <SignalRow label="Thyroid output" signal={thyroid} />
        <SignalRow label="Stress pattern" signal={stress} />
        <SignalRow label="Metabolic Response to Food" signal={metabolic} />
      </div>
    </div>
  );
}
