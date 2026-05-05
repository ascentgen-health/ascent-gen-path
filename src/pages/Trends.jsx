import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { calculateGQ, formatTemp } from '@/lib/gq';
import { format, parseISO, subDays } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Lock, Check } from 'lucide-react';

const WINDOWS = [
  { label: '7D',  days: 7,  locked: false },
  { label: '14D', days: 14, locked: false },
  { label: '30D', days: 30, locked: true  },
  { label: '90D', days: 90, locked: true  },
];

const getBandColor = (band) =>
  band === 'Ascending' ? '#7AAE7A' : band === 'Kindling' ? '#E4A83C' : '#E07070';

const SectionHeader = ({ children, sub }) => (
  <div className="mb-4">
    <h3 className="font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text2)' }}>
      {children}
    </h3>
    {sub && <p className="font-jost text-xs mt-1" style={{ color: 'var(--text3)' }}>{sub}</p>}
  </div>
);

const SectionDivider = ({ label }) => (
  <div className="flex items-center gap-3 pt-2 pb-6">
    <div className="h-px flex-1" style={{ backgroundColor: 'var(--line)' }} />
    <span className="font-jost text-xs tracking-widest uppercase" style={{ color: 'rgba(200,132,26,0.5)' }}>{label}</span>
    <div className="h-px flex-1" style={{ backgroundColor: 'var(--line)' }} />
  </div>
);

// Shared tooltip for raw signal charts
const RawTooltip = ({ active, payload, label, formatFn }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded px-3 py-2 text-xs font-jost" style={{ backgroundColor: '#0D0E18', border: '1px solid rgba(237,228,206,0.1)', color: 'var(--text)' }}>
      <div style={{ color: 'var(--text2)' }} className="mb-1">{label}</div>
      {payload.map((p) => {
        if (p.value == null) return null;
        const display = formatFn ? formatFn(p.name, p.value) : p.value;
        return <div key={p.name} style={{ color: p.color }}>{p.name}: {display}</div>;
      })}
    </div>
  );
};

// Tooltip for GQ correlation charts — shows GQ band color + actual metric value
const CorrelTooltip = ({ active, payload, label, metricName, metricFormat, metricMin, metricMax }) => {
  if (!active || !payload?.length) return null;
  const gqPoint = payload.find(p => p.name === 'GQ');
  const metricPoint = payload.find(p => p.name === 'metric');
  return (
    <div className="rounded px-3 py-2 text-xs font-jost" style={{ backgroundColor: '#0D0E18', border: '1px solid rgba(237,228,206,0.1)', color: 'var(--text)' }}>
      <div style={{ color: 'var(--text2)' }} className="mb-1">{label}</div>
      {gqPoint?.value != null && (
        <div style={{ color: '#E4A83C' }}>GQ: {Math.round(gqPoint.value)}</div>
      )}
      {metricPoint?.value != null && (() => {
        let display = metricPoint.value;
        if (metricFormat === 'temp') display = formatTemp(metricMin + (metricPoint.value / 100) * (metricMax - metricMin));
        else if (metricFormat === 'pulse') display = `${Math.round(metricMin + (metricPoint.value / 100) * (metricMax - metricMin))} bpm`;
        else if (metricFormat === 'sleep') display = `${(metricMin + (metricPoint.value / 100) * (metricMax - metricMin)).toFixed(1)} hrs`;
        else if (metricFormat === 'stress') display = metricPoint.value < 34 ? 'Low' : metricPoint.value < 67 ? 'Moderate' : 'High';
        else if (metricFormat === 'weight') display = `${(metricMin + (metricPoint.value / 100) * (metricMax - metricMin)).toFixed(1)} lbs`;
        return <div style={{ color: 'rgba(237,228,206,0.55)' }}>{metricName}: {display}</div>;
      })()}
    </div>
  );
};

// Builds the GQ + normalized metric dataset for a given window
function buildCorrelData(allReadings, windowDays, getMetricValue) {
  const cutoff = format(subDays(new Date(), windowDays), 'yyyy-MM-dd');
  const windowDates = allReadings
    .map(r => r.date)
    .filter((v, i, a) => a.indexOf(v) === i)
    .filter(d => d >= cutoff)
    .sort();

  const raw = windowDates.map(date => {
    const relevant = allReadings.filter(r => r.date <= date);
    const result = calculateGQ(relevant, 7);
    const reading = allReadings.find(r => r.date === date);
    return {
      date: format(parseISO(date), 'MMM d'),
      gq: result?.gq ?? null,
      band: result?.band ?? null,
      metricRaw: reading ? getMetricValue(reading) : null,
    };
  });

  const metricValues = raw.map(d => d.metricRaw).filter(v => v != null);
  if (metricValues.length === 0) return { data: raw, metricMin: null, metricMax: null, hasMetric: false };

  const metricMin = Math.min(...metricValues);
  const metricMax = Math.max(...metricValues);
  const range = metricMax - metricMin || 1;

  const data = raw.map(d => ({
    ...d,
    metric: d.metricRaw != null ? ((d.metricRaw - metricMin) / range) * 100 : null,
  }));

  return { data, metricMin, metricMax, hasMetric: true };
}

// GQ standalone trend chart
const GQTrendChart = ({ allReadings, windowDays }) => {
  const cutoff = format(subDays(new Date(), windowDays), 'yyyy-MM-dd');
  const windowDates = allReadings
    .map(r => r.date)
    .filter((v, i, a) => a.indexOf(v) === i)
    .filter(d => d >= cutoff)
    .sort();

  const dailyGQ = windowDates.map(date => {
    const relevant = allReadings.filter(r => r.date <= date);
    const result = calculateGQ(relevant, 7);
    return {
      date: format(parseISO(date), 'MMM d'),
      gq: result?.gq ?? null,
      band: result?.band ?? null,
    };
  });

  const validPoints = dailyGQ.filter(d => d.gq !== null);
  if (validPoints.length < 1) return (
    <div className="py-6 text-center">
      <p className="font-jost text-xs" style={{ color: 'var(--text3)' }}>GQ appears after 7 days of readings.</p>
    </div>
  );

  const gqValues = validPoints.map(d => d.gq);
  const minGQ = Math.min(...gqValues);
  const maxGQ = Math.max(...gqValues);

  const GQDot = (props) => {
    const { cx, cy, payload } = props;
    if (!payload.band || payload.gq === null) return null;
    return <circle cx={cx} cy={cy} r={3} fill={getBandColor(payload.band)} />;
  };

  const GQTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const p = payload[0];
    return (
      <div className="rounded px-3 py-2 text-xs font-jost" style={{ backgroundColor: '#0D0E18', border: '1px solid rgba(237,228,206,0.1)', color: 'var(--text)' }}>
        <div style={{ color: 'var(--text2)' }} className="mb-1">{label}</div>
        <div style={{ color: p.payload.band ? getBandColor(p.payload.band) : '#E4A83C' }}>
          GQ: {Math.round(p.value ?? 0)} {p.payload.band ? `· ${p.payload.band}` : ''}
        </div>
      </div>
    );
  };

  return (
    <div style={{ paddingBottom: '1.5rem' }}>
      <SectionHeader sub="Band colors: red = Dormant, amber = Kindling, green = Ascending">GQ Trend</SectionHeader>
      <div className="flex gap-4 mb-3 text-xs">
        {minGQ < 70  && <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#E07070' }} />Dormant</span>}
        {(minGQ < 90 && maxGQ >= 70) && <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#E4A83C' }} />Kindling</span>}
        {maxGQ >= 90 && <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#7AAE7A' }} />Ascending</span>}
      </div>
      <ResponsiveContainer width="100%" height={140}>
        <LineChart data={dailyGQ} margin={{ top: 5, right: 15, left: -5, bottom: 0 }}>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <Tooltip content={<GQTooltip />} />
          <ReferenceLine y={70} stroke="rgba(228,168,60,0.2)" strokeDasharray="4 4" />
          <ReferenceLine y={90} stroke="rgba(122,174,122,0.2)" strokeDasharray="4 4" />
          <Line type="monotone" dataKey="gq" stroke="rgba(237,228,206,0.2)" strokeWidth={1.5} dot={<GQDot />} activeDot={{ r: 5 }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Generic GQ vs single metric correlation chart
const GQvsMetric = ({ allReadings, windowDays, title, sub, metricKey, metricFormat, metricColor, getMetricValue, noDataMsg }) => {
  const { data, metricMin, metricMax, hasMetric } = buildCorrelData(allReadings, windowDays, getMetricValue);
  const hasGQ = data.some(d => d.gq !== null);

  const GQDot = (props) => {
    const { cx, cy, payload } = props;
    if (!payload.band || payload.gq === null) return null;
    return <circle cx={cx} cy={cy} r={3} fill={getBandColor(payload.band)} />;
  };

  return (
    <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1.5rem', paddingBottom: '1.5rem' }}>
      <SectionHeader sub={sub}>{title}</SectionHeader>
      {!hasMetric && (
        <p className="font-jost text-xs" style={{ color: 'var(--text3)' }}>{noDataMsg || `Log ${title.toLowerCase()} to see this correlation.`}</p>
      )}
      {hasMetric && !hasGQ && (
        <p className="font-jost text-xs" style={{ color: 'var(--text3)' }}>GQ appears after 7 days of readings.</p>
      )}
      {hasMetric && hasGQ && (
        <>
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={data} margin={{ top: 5, right: 15, left: -5, bottom: 0 }}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={false} axisLine={false} tickLine={false} />
              <Tooltip content={<CorrelTooltip metricName={title} metricFormat={metricFormat} metricMin={metricMin} metricMax={metricMax} />} />
              <ReferenceLine y={70} stroke="rgba(228,168,60,0.15)" strokeDasharray="4 4" />
              <ReferenceLine y={90} stroke="rgba(122,174,122,0.15)" strokeDasharray="4 4" />
              {/* GQ line — band-colored dots */}
              <Line type="monotone" dataKey="gq" name="GQ" stroke="rgba(237,228,206,0.2)" strokeWidth={1.5} dot={<GQDot />} activeDot={{ r: 5 }} connectNulls />
              {/* Metric line */}
              <Line type="monotone" dataKey="metric" name="metric" stroke={metricColor} strokeWidth={1.5} dot={{ r: 2, fill: metricColor }} activeDot={{ r: 4 }} connectNulls strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: '#E4A83C' }} />
              GQ (band-colored)
            </span>
            <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
              <span className="w-4 h-px inline-block" style={{ backgroundColor: metricColor, borderTop: `1px dashed ${metricColor}` }} />
              {title}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

const TrendsChart = ({ allReadings, filteredReadings, windowDays }) => {
  if (!filteredReadings || filteredReadings.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="font-cormorant italic text-2xl mb-2" style={{ color: 'var(--text)' }}>Not enough data yet</p>
        <p className="font-jost text-sm leading-relaxed max-w-sm mx-auto" style={{ color: 'var(--text2)' }}>
          Trends appear after a few days of logging. Keep tracking waking and post-meal readings.
        </p>
      </div>
    );
  }

  const chartData = filteredReadings
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(r => ({
      date:          format(parseISO(r.date), 'MMM d'),
      wakingTemp:    r.waking_temp,
      postmealTemp:  r.postmeal_temp,
      wakingPulse:   r.waking_pulse,
      postmealPulse: r.postmeal_pulse,
      weight:        r.weight,
      sleepHours:    r.sleep_hours,
      stressLevel:   r.stress_level === 'low' ? 1 : r.stress_level === 'moderate' ? 2 : r.stress_level === 'high' ? 3 : null,
    }));

  const hasWeight = chartData.some(d => d.weight != null) ||
    allReadings.filter(r => r.date >= format(subDays(new Date(), windowDays), 'yyyy-MM-dd')).some(r => r.weight != null);
  const hasSleep  = chartData.some(d => d.sleepHours != null);
  const hasStress = chartData.some(d => d.stressLevel != null);
  const hasEarlySignal = filteredReadings.length >= 3 && filteredReadings.length < 7;

  // Merge weight from allReadings into chartData by date
  const weightByDate = {};
  allReadings.filter(r => r.weight != null).forEach(r => { weightByDate[r.date] = r.weight; });
  const chartDataWithWeight = chartData.map(d => {
    const isoDate = filteredReadings.find(r => format(parseISO(r.date), 'MMM d') === d.date)?.date;
    return { ...d, weight: d.weight ?? (isoDate ? weightByDate[isoDate] : null) };
  });

  const tempFormat = (name, val) => val ? formatTemp(val) : '--';
  const pulseFormat = (name, val) => `${val} bpm`;

  return (
    <div className="space-y-0">

      {/* ── Section 1: GQ & Correlations ── */}
      <GQTrendChart allReadings={allReadings} windowDays={windowDays} />

      <SectionDivider label="GQ Correlations" />

      <GQvsMetric
        allReadings={allReadings}
        windowDays={windowDays}
        title="Sleep"
        sub="Does your GQ rise after better sleep? GQ dots colored by band."
        metricFormat="sleep"
        metricColor="rgba(122,174,122,0.7)"
        getMetricValue={r => r.sleep_hours ?? null}
        noDataMsg="Log sleep hours to see how rest affects your GQ."
      />

      <GQvsMetric
        allReadings={allReadings}
        windowDays={windowDays}
        title="Stress"
        sub="Does high stress precede a GQ drop 1-2 days later?"
        metricFormat="stress"
        metricColor="#E07070"
        getMetricValue={r => r.stress_level === 'low' ? 33 : r.stress_level === 'moderate' ? 66 : r.stress_level === 'high' ? 100 : null}
        noDataMsg="Log stress level to see how it correlates with your GQ."
      />

      <GQvsMetric
        allReadings={allReadings}
        windowDays={windowDays}
        title="Weight"
        sub="Weight trend alongside your GQ. Both normalized to the same scale."
        metricFormat="weight"
        metricColor="rgba(237,228,206,0.4)"
        getMetricValue={r => r.weight ?? null}
        noDataMsg="Log weight to see how body composition tracks with your GQ."
      />

      {/* ── Section 2: Raw Signals ── */}
      <SectionDivider label="Raw Signals" />

      {/* Temperature */}
      <div style={{ paddingBottom: '1.5rem' }}>
        <SectionHeader sub="Waking and post-meal temperatures. Dashed lines = target range (97.8 and 98.6°F).">Temperature</SectionHeader>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={chartDataWithWeight} margin={{ top: 5, right: 15, left: -5, bottom: 0 }}>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}°`} />
            <Tooltip content={<RawTooltip formatFn={tempFormat} />} />
            <ReferenceLine y={97.8} stroke="rgba(200,132,26,0.2)" strokeDasharray="4 4" />
            <ReferenceLine y={98.6} stroke="rgba(200,132,26,0.15)" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="wakingTemp"   name="Waking Temp"   stroke="#C8841A" strokeWidth={1.5} dot={{ r: 2, fill: '#C8841A' }} activeDot={{ r: 4 }} connectNulls />
            <Line type="monotone" dataKey="postmealTemp" name="Post-meal Temp" stroke="#E4A83C" strokeWidth={1.5} dot={{ r: 2, fill: '#E4A83C' }} activeDot={{ r: 4 }} connectNulls />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap gap-3 mt-2 text-xs">
          <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-3 h-px inline-block" style={{ backgroundColor: '#C8841A' }} /> Waking</span>
          <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-3 h-px inline-block" style={{ backgroundColor: '#E4A83C' }} /> Post-meal</span>
        </div>
      </div>

      {/* Pulse */}
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1.5rem', paddingBottom: '1.5rem' }}>
        <SectionHeader sub="Waking and post-meal pulse. Dashed lines = target range (75 and 85 bpm).">Pulse</SectionHeader>
        <ResponsiveContainer width="100%" height={160}>
          <LineChart data={chartData} margin={{ top: 5, right: 15, left: -5, bottom: 0 }}>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
            <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
            <Tooltip content={<RawTooltip formatFn={pulseFormat} />} />
            <ReferenceLine y={75} stroke="rgba(122,174,122,0.15)" strokeDasharray="4 4" />
            <ReferenceLine y={85} stroke="rgba(122,174,122,0.15)" strokeDasharray="4 4" />
            <Line type="monotone" dataKey="wakingPulse"   name="Waking Pulse"   stroke="#7AAE7A"                strokeWidth={1.5} dot={{ r: 2, fill: '#7AAE7A' }}                activeDot={{ r: 4 }} connectNulls />
            <Line type="monotone" dataKey="postmealPulse" name="Post-meal Pulse" stroke="rgba(122,174,122,0.6)" strokeWidth={1.5} dot={{ r: 2, fill: 'rgba(122,174,122,0.6)' }} activeDot={{ r: 4 }} connectNulls />
          </LineChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap gap-3 mt-2 text-xs">
          <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-3 h-px inline-block" style={{ backgroundColor: '#7AAE7A' }} /> Waking</span>
          <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-3 h-px inline-block" style={{ backgroundColor: 'rgba(122,174,122,0.6)' }} /> Post-meal</span>
        </div>
      </div>

      {/* Weight standalone */}
      <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1.5rem', paddingBottom: '1.5rem' }}>
        <SectionHeader>Weight</SectionHeader>
        {hasWeight ? (
          <>
            <ResponsiveContainer width="100%" height={140}>
              <LineChart data={chartDataWithWeight} margin={{ top: 5, right: 15, left: -5, bottom: 0 }}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
                <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
                <Tooltip content={<RawTooltip formatFn={(n, v) => `${v} lbs`} />} />
                <Line type="monotone" dataKey="weight" name="Weight" stroke="rgba(237,228,206,0.4)" strokeWidth={1.5} dot={{ r: 2, fill: 'rgba(237,228,206,0.4)' }} activeDot={{ r: 4 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex gap-3 mt-2 text-xs">
              <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-3 h-px inline-block" style={{ backgroundColor: 'rgba(237,228,206,0.4)' }} /> Weight (lbs)</span>
            </div>
          </>
        ) : (
          <p className="font-jost text-xs" style={{ color: 'var(--text3)' }}>Log weight in your daily readings to see this trend.</p>
        )}
      </div>

      {/* Sleep standalone */}
      {hasSleep && (
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1.5rem', paddingBottom: '1.5rem' }}>
          <SectionHeader>Sleep</SectionHeader>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={chartData} margin={{ top: 5, right: 15, left: -5, bottom: 0 }}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 12]} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}h`} />
              <Tooltip content={<RawTooltip formatFn={(n, v) => `${v}h`} />} />
              <ReferenceLine y={8} stroke="rgba(122,174,122,0.15)" strokeDasharray="4 4" />
              <Line type="monotone" dataKey="sleepHours" name="Sleep" stroke="rgba(122,174,122,0.5)" strokeWidth={1.5} dot={{ r: 2, fill: 'rgba(122,174,122,0.5)' }} activeDot={{ r: 4 }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex gap-3 mt-2 text-xs">
            <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-3 h-px inline-block" style={{ backgroundColor: 'rgba(122,174,122,0.5)' }} /> Sleep (hrs)</span>
          </div>
        </div>
      )}

      {/* Stress standalone */}
      {hasStress && (
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1.5rem', paddingBottom: '1.5rem' }}>
          <SectionHeader>Stress Level</SectionHeader>
          <ResponsiveContainer width="100%" height={100}>
            <LineChart data={chartData} margin={{ top: 5, right: 15, left: -5, bottom: 0 }}>
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0.5, 3.5]} ticks={[1, 2, 3]} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} tickFormatter={(v) => v === 1 ? 'Low' : v === 2 ? 'Mod' : 'High'} />
              <Tooltip content={<RawTooltip formatFn={(n, v) => v === 1 ? 'Low' : v === 2 ? 'Moderate' : 'High'} />} />
              <Line type="monotone" dataKey="stressLevel" name="Stress" stroke="#E07070" strokeWidth={1.5} dot={{ r: 3, fill: '#E07070' }} activeDot={{ r: 5 }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {hasEarlySignal && (
        <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1.5rem' }}>
          <p className="font-jost text-xs leading-relaxed" style={{ color: 'var(--text3)' }}>
            Early signal, based on recent readings. Becomes more reliable as your streak grows.
          </p>
        </div>
      )}
    </div>
  );
};

const PremiumWaitlist = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const waitlistMutation = useMutation({
    mutationFn: async (emailVal) => {
      const user = await base44.auth.me();
      return base44.entities.PremiumWaitlist.create({
        email: emailVal,
        user_id: user?.id ?? null,
        source: 'trends_page',
      });
    },
    onSuccess: () => { setSubmitted(true); setError(''); },
    onError: (err) => {
      if (err?.message?.includes('not found') || err?.message?.includes('entity')) {
        setSubmitted(true);
      } else {
        setError('Could not save your email. Please try again or contact us directly.');
      }
    },
  });

  const handleSubmit = () => {
    if (!email || !email.includes('@')) { setError('Enter a valid email address.'); return; }
    setError('');
    waitlistMutation.mutate(email);
  };

  return (
    <div className="mt-8 p-6 rounded-lg" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
      <h2 className="font-cinzel text-sm tracking-widest uppercase mb-1" style={{ color: 'var(--text)' }}>
        Deeper patterns <span style={{ color: '#E4A83C' }}>· Premium</span>
      </h2>
      <p className="font-jost text-xs leading-relaxed mb-5" style={{ color: 'var(--text2)' }}>
        30D and 90D windows, health data import, AI interpretation of your trends in bioenergetic language. Coming soon.
      </p>
      {submitted ? (
        <div className="flex items-center gap-2" style={{ color: '#7AAE7A' }}>
          <Check size={14} />
          <span className="font-jost text-sm">You're on the list. We'll email you when Premium launches.</span>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(''); }}
              placeholder="your@email.com"
              className="flex-1 rounded px-3 py-2 font-jost text-sm outline-none"
              style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
              onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
              onBlur={e => e.target.style.borderColor = 'var(--line)'}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            />
            <button
              onClick={handleSubmit}
              disabled={waitlistMutation.isPending}
              className="px-4 py-2 font-jost text-xs tracking-widest uppercase transition-all shrink-0"
              style={{ backgroundColor: 'rgba(200,132,26,0.15)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.3)' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.25)'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.15)'}
            >
              {waitlistMutation.isPending ? '...' : 'Join waitlist'}
            </button>
          </div>
          {error && <p className="font-jost text-xs" style={{ color: '#E07070' }}>{error}</p>}
          <p className="font-jost text-xs" style={{ color: 'var(--text3)' }}>Emailed only when Premium launches. Nothing else.</p>
        </div>
      )}
    </div>
  );
};

export default function Trends() {
  const [windowDays, setWindowDays] = useState(7);

  const { data: readings = [], isLoading } = useQuery({
    queryKey: ['readings'],
    queryFn: async () => {
      const user = await base44.auth.me();
      if (!user) return [];
      return base44.entities.Reading.filter({ created_by: user.email }, '-date', 120);
    },
  });

  const cutoffDate = format(subDays(new Date(), windowDays), 'yyyy-MM-dd');
  const filteredReadings = readings
    .filter(r => r.date >= cutoffDate)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: '#C8841A', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-10 flex items-center gap-4">
        <div className="w-px h-10 shrink-0" style={{ background: 'linear-gradient(to bottom, transparent, #C8841A, transparent)' }} />
        <div>
          <h1 className="font-cinzel text-xl tracking-widest uppercase" style={{ color: 'var(--text)' }}>Trends</h1>
          <p className="font-cormorant italic text-lg leading-snug" style={{ color: 'var(--text2)' }}>
            How your metabolism is moving over time.
          </p>
        </div>
      </div>

      <div className="mb-8 flex rounded overflow-hidden" style={{ border: '1px solid var(--line)', width: 'fit-content' }}>
        {WINDOWS.map(({ label, days, locked }) => (
          <button
            key={days}
            onClick={() => !locked && setWindowDays(days)}
            disabled={locked}
            title={locked ? 'Available in Premium' : ''}
            className="flex items-center gap-1.5 px-5 py-2 font-jost text-xs tracking-widest uppercase transition-all"
            style={{
              backgroundColor: !locked && windowDays === days ? 'rgba(200,132,26,0.2)' : locked ? 'rgba(0,0,0,0.05)' : 'transparent',
              color: locked ? 'var(--text3)' : windowDays === days ? '#E4A83C' : 'var(--text3)',
              borderRight: '1px solid var(--line)',
              cursor: locked ? 'not-allowed' : 'pointer',
              opacity: locked ? 0.5 : 1,
            }}
          >
            {locked && <Lock size={10} />}
            {label}
          </button>
        ))}
      </div>

      <div key={windowDays} className="p-6 rounded-lg" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
        {filteredReadings.length < 3 ? (
          <TrendsChart allReadings={readings} filteredReadings={[]} windowDays={windowDays} />
        ) : (
          <TrendsChart allReadings={readings} filteredReadings={filteredReadings} windowDays={windowDays} />
        )}
      </div>

      <PremiumWaitlist />
    </div>
  );
}
