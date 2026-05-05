import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format, parseISO } from 'date-fns';
import { formatTemp } from '@/lib/gq';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded px-3 py-2 text-xs font-jost" style={{ backgroundColor: '#0D0E18', border: '1px solid rgba(237,228,206,0.1)', color: 'var(--text)' }}>
      <div style={{ color: 'var(--text2)' }} className="mb-1">{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ color: p.color }}>
          {p.name === 'Waking Temp' || p.name === 'Post-meal Temp' 
            ? `${p.name}: ${formatTemp(p.value, 'F')}`
            : `${p.name}: ${p.value} bpm`
          }
        </div>
      ))}
    </div>
  );
};

export default function CombinedMetricsChart({ readings }) {
  const data = readings
    .filter(r => r.waking_temp || r.postmeal_temp || r.waking_pulse || r.postmeal_pulse)
    .map(r => ({
      date: format(parseISO(r.date), 'MMM d'),
      'Waking Temp': r.waking_temp,
      'Post-meal Temp': r.postmeal_temp,
      'Waking Pulse': r.waking_pulse,
      'Post-meal Pulse': r.postmeal_pulse,
    }));

  return (
    <div>
      <h3 className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text2)' }}>
        Metrics Trend
      </h3>
      <ResponsiveContainer width="100%" height={140}>
         <LineChart data={data} margin={{ top: 4, right: 8, left: -25, bottom: 0 }}>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="left" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}°`} />
          <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine yAxisId="left" y={97.8} stroke="rgba(200,132,26,0.2)" strokeDasharray="4 4" />
          <ReferenceLine yAxisId="left" y={98.6} stroke="rgba(200,132,26,0.15)" strokeDasharray="4 4" />
          <ReferenceLine yAxisId="right" y={60} stroke="rgba(122,174,122,0.15)" strokeDasharray="4 4" />
          <ReferenceLine yAxisId="right" y={85} stroke="rgba(122,174,122,0.15)" strokeDasharray="4 4" />
          
          <Line yAxisId="left" type="monotone" dataKey="Waking Temp" stroke="#C8841A" strokeWidth={1.5} dot={{ r: 2, fill: '#C8841A' }} activeDot={{ r: 4 }} connectNulls />
          <Line yAxisId="left" type="monotone" dataKey="Post-meal Temp" stroke="#E4A83C" strokeWidth={1.5} dot={{ r: 2, fill: '#E4A83C' }} activeDot={{ r: 4 }} connectNulls />
          <Line yAxisId="right" type="monotone" dataKey="Waking Pulse" stroke="#7AAE7A" strokeWidth={1} dot={{ r: 2, fill: '#7AAE7A' }} activeDot={{ r: 4 }} connectNulls />
          <Line yAxisId="right" type="monotone" dataKey="Post-meal Pulse" stroke="rgba(122,174,122,0.7)" strokeWidth={2} dot={{ r: 2, fill: 'rgba(122,174,122,0.7)' }} activeDot={{ r: 4 }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-3 mt-2 text-xs">
        <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
          <span className="w-3 h-px inline-block" style={{ backgroundColor: '#C8841A' }} /> Waking Temp
        </span>
        <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
          <span className="w-3 h-px inline-block" style={{ backgroundColor: '#E4A83C' }} /> Post-meal Temp
        </span>
        <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
          <span className="w-3 h-px inline-block" style={{ backgroundColor: '#7AAE7A' }} /> Waking Pulse
        </span>
        <span className="flex items-center gap-1.5" style={{ color: 'var(--text3)' }}>
          <span className="w-3 h-px inline-block" style={{ backgroundColor: 'rgba(122,174,122,0.6)' }} /> Post-meal Pulse
        </span>
      </div>
    </div>
  );
}