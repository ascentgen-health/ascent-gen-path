import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format, parseISO } from 'date-fns';
import { formatTemp } from '@/lib/gq';

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded px-3 py-2 text-xs font-jost" style={{ backgroundColor: '#0D0E18', border: '1px solid rgba(237,228,206,0.1)', color: 'var(--text)' }}>
      <div style={{ color: 'var(--text2)' }} className="mb-1">{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color }}>
          {p.name}: {unit === 'temp' ? formatTemp(p.value, 'F') : `${p.value} bpm`}
        </div>
      ))}
    </div>
  );
};

export function TempChart({ readings }) {
  const data = readings
    .filter(r => r.waking_temp || r.postmeal_temp)
    .map(r => ({
      date: format(parseISO(r.date), 'MMM d'),
      Waking: r.waking_temp,
      'Post-meal': r.postmeal_temp,
    }));

  return (
    <div>
      <h3 className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text2)' }}>
        Temperature
      </h3>
      <ResponsiveContainer width="100%" height={140}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}°`} />
          <Tooltip content={<CustomTooltip unit="temp" />} />
          <ReferenceLine y={97.8} stroke="rgba(200,132,26,0.25)" strokeDasharray="4 4" />
          <ReferenceLine y={98.6} stroke="rgba(200,132,26,0.15)" strokeDasharray="4 4" />
          <Line type="monotone" dataKey="Waking" stroke="#C8841A" strokeWidth={1.5} dot={{ r: 2, fill: '#C8841A' }} activeDot={{ r: 4 }} connectNulls />
          <Line type="monotone" dataKey="Post-meal" stroke="#E4A83C" strokeWidth={1.5} dot={{ r: 2, fill: '#E4A83C' }} activeDot={{ r: 4 }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-1">
        <span className="font-jost text-xs flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
          <span className="w-3 h-px inline-block" style={{ backgroundColor: '#C8841A' }} /> Waking
        </span>
        <span className="font-jost text-xs flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
          <span className="w-3 h-px inline-block" style={{ backgroundColor: '#E4A83C' }} /> Post-meal
        </span>
      </div>
    </div>
  );
}

export function PulseChart({ readings }) {
  const data = readings
    .filter(r => r.waking_pulse || r.postmeal_pulse)
    .map(r => ({
      date: format(parseISO(r.date), 'MMM d'),
      Waking: r.waking_pulse,
      'Post-meal': r.postmeal_pulse,
    }));

  return (
    <div>
      <h3 className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text2)' }}>
        Pulse
      </h3>
      <ResponsiveContainer width="100%" height={140}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}`} />
          <Tooltip content={<CustomTooltip unit="pulse" />} />
          <ReferenceLine y={60} stroke="rgba(122,174,122,0.2)" strokeDasharray="4 4" />
          <ReferenceLine y={85} stroke="rgba(122,174,122,0.2)" strokeDasharray="4 4" />
          <Line type="monotone" dataKey="Waking" stroke="#7AAE7A" strokeWidth={1} dot={{ r: 2, fill: '#7AAE7A' }} activeDot={{ r: 4 }} connectNulls />
          <Line type="monotone" dataKey="Post-meal" stroke="rgba(122,174,122,0.7)" strokeWidth={2} dot={{ r: 2, fill: 'rgba(122,174,122,0.7)' }} activeDot={{ r: 4 }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-1">
        <span className="font-jost text-xs flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
          <span className="w-3 h-px inline-block" style={{ backgroundColor: '#7AAE7A' }} /> Waking
        </span>
        <span className="font-jost text-xs flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
          <span className="w-3 h-px inline-block" style={{ backgroundColor: 'rgba(122,174,122,0.6)' }} /> Post-meal
        </span>
      </div>
    </div>
  );
}