import { useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format, parseISO } from 'date-fns';
import { calculateGQ } from '@/lib/gq';

const getBandColor = (band) => {
  return band === 'Ascending' ? '#7AAE7A' : band === 'Kindling' ? '#E4A83C' : '#E07070';
};

export default function GQTrendVisualization({ readings, windowDays, highlightToday }) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayLabel = format(parseISO(todayStr), 'MMM d');

  const dailyGQ = readings
    .map(r => r.date)
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort()
    .map((date) => {
      const relevantReadings = readings.filter(r => r.date <= date);
      const gqResult = calculateGQ(relevantReadings, 7);
      return {
        date: format(parseISO(date), 'MMM d'),
        rawDate: date,
        gq: gqResult.gq || 0,
        band: gqResult.band,
      };
    })
    .slice(-(windowDays));

  if (dailyGQ.length < 2) return null;

  const gqValues = dailyGQ.map(d => d.gq).filter(v => v > 0);
  const minGQ = Math.min(...gqValues);
  const maxGQ = Math.max(...gqValues);

  const hasDormant = minGQ < 70;
  const hasKindling = (minGQ < 90 && maxGQ >= 70) || (minGQ >= 70 && maxGQ < 90);
  const hasAscending = maxGQ >= 90;

  const todayIndex = dailyGQ.findIndex(d => d.rawDate === todayStr);

  // Custom dot — larger + outlined for today's point
  const CustomDot = (props) => {
    const { cx, cy, payload } = props;
    const color = payload.band ? getBandColor(payload.band) : '#E07070';
    const isToday = payload.rawDate === todayStr;
    if (isToday) {
      return (
        <g>
          <circle cx={cx} cy={cy} r={7} fill={color} opacity={0.18} />
          <circle cx={cx} cy={cy} r={4} fill={color} stroke={color} strokeWidth={1.5} />
        </g>
      );
    }
    return <circle cx={cx} cy={cy} r={3} fill={color} />;
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <h3 className="font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text2)' }}>
        GQ Trend
      </h3>

      <div className="flex gap-3 text-xs">
        {hasDormant && <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-2 h-2" style={{ backgroundColor: '#E07070' }} />Dormant</span>}
        {hasKindling && <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-2 h-2" style={{ backgroundColor: '#E4A83C' }} />Kindling</span>}
        {hasAscending && <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}><span className="w-2 h-2" style={{ backgroundColor: '#7AAE7A' }} />Ascending</span>}
      </div>

      <ResponsiveContainer width="100%" height={120}>
        <LineChart
          data={dailyGQ}
          margin={{ top: 5, right: 15, left: -5, bottom: 0 }}
        >
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#0D0E18', border: '1px solid rgba(237,228,206,0.1)', borderRadius: '4px' }}
            labelStyle={{ color: 'var(--text)' }}
            formatter={(value, name, props) => {
              const band = props?.payload?.band;
              const color = band ? getBandColor(band) : '#E4A83C';
              return [<span style={{ color }}>{Math.round(value)}</span>, 'GQ'];
            }}
            // Show tooltip for today's point when highlightToday is true
            defaultIndex={highlightToday && todayIndex >= 0 ? todayIndex : undefined}
          />
          {hasDormant && <ReferenceLine y={70} stroke="rgba(228,168,60,0.2)" strokeDasharray="4 4" />}
          {(hasKindling || hasAscending) && <ReferenceLine y={90} stroke="rgba(122,174,122,0.2)" strokeDasharray="4 4" />}
          <Line type="monotone" dataKey="gq" stroke="rgba(237,228,206,0.25)" strokeWidth={1.5} dot={<CustomDot />} activeDot={{ r: 6 }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}