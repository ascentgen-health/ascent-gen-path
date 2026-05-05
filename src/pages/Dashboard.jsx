import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { calculateGQ, formatTemp, getTodayTag, BAND_DESCRIPTIONS } from '@/lib/gq';
import GQThermometer from '@/components/GQThermometer';
import GQTrendVisualization from '@/components/GQTrendVisualization';
import CombinedMetricsChart from '@/components/CombinedMetricsChart';
import GQGuidance from '@/components/GQGuidance';
import { format, parseISO } from 'date-fns';
import { PlusCircle } from 'lucide-react';
import StreakCounter from '@/components/StreakCounter';
import MetabolicSignalPanel from '@/components/MetabolicSignalPanel';
import FlameVisualization from '@/components/FlameVisualization';

const getBandColor = (band) =>
  band === 'Ascending' ? '#7AAE7A' : band === 'Kindling' ? '#E4A83C' : '#E07070';

const FREE_WINDOWS = [
  { label: '7D', days: 7 },
  { label: '14D', days: 14 },
  { label: '30D', days: 30, locked: true },
  { label: '90D', days: 90, locked: true },
];

export default function Dashboard() {
  const [windowDays, setWindowDays] = useState(7);
  const [expandPattern, setExpandPattern] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [highlightTodayChart, setHighlightTodayChart] = useState(false);

  useEffect(() => {
    base44.auth.me().then(u => {
      if (u?.first_name) setFirstName(u.first_name);
    });
  }, []);

  const { data: readings = [], isLoading } = useQuery({
    queryKey: ['readings'],
    queryFn: async () => {
      const user = await base44.auth.me();
      if (!user) return [];
      return base44.entities.Reading.filter({ created_by: user.email }, '-date', 120);
    },
  });

  const gqResult = calculateGQ(readings, windowDays);
  const gq14d = calculateGQ(readings, 14);
  const chartReadings = [...readings]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-windowDays);
  const latest = [...readings]
    .filter(r => new Date(r.date) <= new Date())
    .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayReading = readings.find(r => r.date === todayStr) || null;
  const todayTag = getTodayTag(todayReading);

  // Derive today's band from today's pattern tag alone — independent of 7D GQ
  const todayBand =
    todayTag === 'Warm & Steady' ? 'Ascending'
    : todayTag === 'Hot but Wired' ? 'Kindling'
    : todayTag === 'Cold & Slow' ? 'Dormant'
    : null;
  const todayColor = todayBand ? getBandColor(todayBand) : 'var(--text2)';

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: '#C8841A', borderTopColor: 'transparent' }} />
      </div>
    );
  }

  if (readings.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* GQ Gauge - No readings */}
        <div
          className="relative overflow-hidden rounded-lg"
          style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}
        >
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse at 50% 0%, rgba(200,132,26,0.08) 0%, transparent 70%)',
            }}
          />

          <div className="relative px-6 py-8">
            <div className="flex justify-center mb-6">
              <div className="flex rounded" style={{ border: '1px solid var(--line)' }}>
                {FREE_WINDOWS.map(({ label, days, locked }) => (
                  <button
                    key={days}
                    disabled={locked}
                    className="px-5 py-2 font-jost text-xs tracking-widest uppercase transition-all"
                    style={{
                      backgroundColor: 'rgba(0,0,0,0.05)',
                      color: 'var(--text3)',
                      borderRight: '1px solid var(--line)',
                      minWidth: 56,
                      cursor: 'not-allowed',
                      opacity: 0.5,
                    }}
                    title={locked ? 'Available in Premium' : ''}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="py-6 text-center">
              <p className="font-jost text-xs tracking-widest uppercase mb-2" style={{ color: 'var(--text3)' }}>
                Generative Quotient
              </p>
              <p className="font-cinzel font-bold text-6xl mb-4" style={{ color: '#FFFFFF', letterSpacing: '-0.05em' }}>
                —
              </p>
              <p className="font-jost text-sm mb-6" style={{ color: 'var(--text2)' }}>
                No readings yet
              </p>
              <p className="font-jost text-sm leading-relaxed max-w-sm mx-auto" style={{ color: 'var(--text2)' }}>
                Log waking and post‑meal readings to start generating generative quotient (GQ). The About section explains how the score works and how patterns form.
              </p>
            </div>
          </div>
        </div>

        {/* Begin Your Ascent Panel */}
        <div className="p-6 rounded-lg" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
          <h2 className="font-cinzel text-lg tracking-widest uppercase mb-3" style={{ color: 'var(--text)' }}>
            Begin your ascent
          </h2>
          <p className="font-jost text-sm leading-relaxed mb-6" style={{ color: 'var(--text2)' }}>
            Log today's waking temperature and pulse, then add post‑meal readings after a main meal. GQ appears once there is enough signal across days. The About section walks through examples and ideal setups.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/records"
              className="flex items-center justify-center gap-2 px-6 py-3 font-jost text-sm tracking-wider uppercase transition-all rounded"
              style={{ backgroundColor: 'rgba(200,132,26,0.15)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.3)' }}
            >
              <PlusCircle size={16} />
              Log today's readings
            </Link>
            <Link
              to="/about"
              className="flex items-center justify-center px-6 py-3 font-jost text-sm tracking-wider uppercase transition-all rounded"
              style={{ backgroundColor: 'transparent', color: 'var(--text2)', border: '1px solid var(--line)' }}
            >
              Read more in About
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6 space-y-6">

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-end', justifyContent: 'center', padding: '2rem 0' }}>
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
    <FlameVisualization gq={30} />
    <span style={{ fontFamily: 'Jost', fontSize: 11, color: '#A01A10', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Dormant</span>
  </div>
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
    <FlameVisualization gq={75} />
    <span style={{ fontFamily: 'Jost', fontSize: 11, color: '#E8821A', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Kindling</span>
  </div>
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
    <FlameVisualization gq={95} />
    <span style={{ fontFamily: 'Jost', fontSize: 11, color: '#F8E880', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Ascending</span>
  </div>
</div>

      {/* Welcome */}
      {firstName ? (
        <p className="font-cormorant italic text-lg" style={{ color: 'var(--text2)' }}>
          Welcome back, {firstName}.
        </p>
      ) : null}

      {/* === STREAK === */}
      {readings.length > 0 && <StreakCounter readings={readings} />}

      {/* === TODAY'S STATE === */}
      {todayReading && (
        <div
          className="px-5 py-4 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          style={{ backgroundColor: 'var(--panel)', border: `1px solid ${todayBand ? todayColor + '40' : 'var(--line)'}`, cursor: 'default' }}
          onMouseEnter={() => setHighlightTodayChart(true)}
          onMouseLeave={() => setHighlightTodayChart(false)}
        >
          <div>
            <p className="font-jost text-xs tracking-widest uppercase mb-1" style={{ color: 'var(--text3)' }}>Today</p>
            <p className="font-cormorant italic text-xl" style={{ color: todayColor }}>
              {todayTag ?? '—'}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            {[
              { label: 'Waking Temp',     value: todayReading.waking_temp    ? formatTemp(todayReading.waking_temp)    : null },
              { label: 'Post-meal Temp',  value: todayReading.postmeal_temp  ? formatTemp(todayReading.postmeal_temp)  : null },
              { label: 'Waking Pulse',    value: todayReading.waking_pulse   ? `${todayReading.waking_pulse} bpm`      : null },
              { label: 'Post-meal Pulse', value: todayReading.postmeal_pulse ? `${todayReading.postmeal_pulse} bpm`    : null },
            ].filter(f => f.value).map(({ label, value }) => (
              <div key={label}>
                <div className="font-jost text-xs" style={{ color: 'var(--text3)' }}>{label}</div>
                <div className="font-cormorant text-base" style={{ color: 'var(--text)' }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === GENERATIVE QUOTIENT === */}
      <div
        className="relative overflow-hidden rounded-lg"
        style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}
      >
        {/* Ambient glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: gqResult?.band === 'Ascending'
              ? 'radial-gradient(ellipse at 50% 0%, rgba(122,174,122,0.08) 0%, transparent 70%)'
              : 'radial-gradient(ellipse at 50% 0%, rgba(200,132,26,0.08) 0%, transparent 70%)',
          }}
        />

        <div className="relative px-6 py-8">
          {/* Window selector */}
          <div className="flex justify-center mb-6">
            <div className="flex rounded" style={{ border: '1px solid var(--line)' }}>
              {FREE_WINDOWS.map(({ label, days, locked }) => (
                <button
                  key={days}
                  onClick={() => !locked && setWindowDays(days)}
                  disabled={locked}
                  className="px-5 py-2 font-jost text-xs tracking-widest uppercase transition-all"
                  style={{
                    backgroundColor: locked ? 'rgba(0,0,0,0.05)' : (windowDays === days ? 'rgba(200,132,26,0.2)' : 'transparent'),
                    color: locked ? 'var(--text3)' : (windowDays === days ? '#E4A83C' : 'var(--text3)'),
                    borderRight: '1px solid var(--line)',
                    minWidth: 56,
                    cursor: locked ? 'not-allowed' : 'pointer',
                    opacity: locked ? 0.5 : 1,
                  }}
                  title={locked ? 'Available in Premium' : ''}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {gqResult?.needsMoreData ? (
            <div className="py-6 text-center">
              <p className="font-cormorant italic text-2xl mb-2" style={{ color: 'var(--text)' }}>
                {gqResult.daysLogged} day{gqResult.daysLogged !== 1 ? 's' : ''} logged
              </p>
              <p className="font-jost text-sm mb-4" style={{ color: 'var(--text2)' }}>
                {gqResult.daysLogged < 7 ? 'Not enough data yet' : 'Generating your signal'}
              </p>
              <p className="font-jost text-sm leading-relaxed max-w-sm mx-auto" style={{ color: 'var(--text2)' }}>
                {gqResult.daysLogged < 7
                  ? 'Daily readings are accumulating. GQ becomes available after a minimum number of days so the score reflects a real pattern rather than a single day. Thresholds and example charts are outlined in About.'
                  : 'A pattern is starting to form. Keep logging waking and post‑meal readings. generative quotient (GQ) is calculated after a minimum number of days so the signal is clear enough to rely on. Details are in About.'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-6 py-6">
              {/* Flame visualization */}
              <FlameVisualization gq={gqResult?.gq || 74} />

              {/* Main thermometer */}
              <GQThermometer gqResult={gqResult} />

              {/* GQ trend visualization */}
              {readings.length >= 2 && (
                <div className="w-full pt-2">
                  <GQTrendVisualization readings={readings} windowDays={windowDays} highlightToday={highlightTodayChart} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* === Status Panel (when some data but not GQ) === */}
      {gqResult?.needsMoreData && (
        <div className="p-6 rounded-lg" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
          <h3 className="font-cinzel text-sm tracking-widest uppercase mb-3" style={{ color: 'var(--text)' }}>
            Early signal
          </h3>
          <p className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
            You've taken the first steps. Over the next one to two weeks, the Dormant, Kindling, or Ascending pattern becomes more visible as heat and rhythm settle. The About section explains what each pattern suggests and how to respond.
          </p>
        </div>
      )}

      {/* === METABOLIC SIGNAL === */}
      {readings.length >= 3 && (
        <MetabolicSignalPanel readings={readings} />
      )}

      {/* === GQ GUIDANCE === */}
      {!gqResult?.needsMoreData && gqResult?.band && (
        <div>
          <GQGuidance band={gqResult.band} />
        </div>
      )}

      {/* === METRICS TRENDS === */}
      {chartReadings.length >= 2 && (
        <div className="p-4" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
          <CombinedMetricsChart readings={chartReadings} />
        </div>
      )}

      {/* === LATEST READING === */}
      {latest && (
        <div className="p-5" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
          <p className="font-jost text-xs tracking-widest uppercase mb-4" style={{ color: 'var(--text3)' }}>
            Latest — {format(parseISO(latest.date), 'MMM d, yyyy')}
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Waking Temp',     value: latest.waking_temp    ? formatTemp(latest.waking_temp)    : '—' },
              { label: 'Post-meal Temp',  value: latest.postmeal_temp  ? formatTemp(latest.postmeal_temp)  : '—' },
              { label: 'Waking Pulse',    value: latest.waking_pulse   ? `${latest.waking_pulse} bpm`      : '—' },
              { label: 'Post-meal Pulse', value: latest.postmeal_pulse ? `${latest.postmeal_pulse} bpm`    : '—' },
            ].map(({ label, value }) => (
              <div key={label}>
                <div className="font-jost text-xs mb-1" style={{ color: 'var(--text3)' }}>{label}</div>
                <div className="font-cormorant text-2xl" style={{ color: 'var(--text)' }}>{value}</div>
              </div>
            ))}
          </div>
          {latest.notes && (
            <p className="font-jost text-sm mt-4 pt-4 leading-relaxed" style={{ color: 'var(--text2)', borderTop: '1px solid var(--line)' }}>
              {latest.notes}
            </p>
          )}
        </div>
      )}

      {/* === LOG NEW READING === */}
      <div className="text-center pb-6">
        <Link
          to="/records"
          className="inline-flex items-center gap-2 px-6 py-3 font-jost text-sm tracking-wider uppercase transition-all"
          style={{ backgroundColor: 'rgba(200,132,26,0.12)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.25)' }}
        >
          <PlusCircle size={15} />
          Log today's readings
        </Link>
      </div>
    </div>
  );
}