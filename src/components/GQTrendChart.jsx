import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { format, parseISO } from 'date-fns';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded px-3 py-2 text-xs font-jost" style={{ backgroundColor: '#0D0E18', border: '1px solid rgba(237,228,206,0.1)', color: 'var(--text)' }}>
      <div style={{ color: 'var(--text2)' }} className="mb-1">{payload[0].payload.date}</div>
      <div style={{ color: payload[0].color }}>GQ: {payload[0].value}</div>
    </div>
  );
};

export default function GQTrendChart({ readings, windowDays }) {
  if (readings.length < 7) return null;

  // Calculate daily GQ using simplified logic: average of waking/postmeal temp and pulse closeness
  const sortedReadings = [...readings].sort((a, b) => new Date(a.date) - new Date(b.date));
  
  const data = sortedReadings.slice(-windowDays).map(r => {
    // Simple GQ: how close to targets (97.8 waking, 98.6 post-meal, 75 waking pulse, 82 post-meal)
    const wakingTempClose = r.waking_temp ? Math.max(0, 100 - Math.abs(r.waking_temp - 97.8) * 10) : 50;
    const postmealTempClose = r.postmeal_temp ? Math.max(0, 100 - Math.abs(r.postmeal_temp - 98.6) * 10) : 50;
    const wakingPulseClose = r.waking_pulse ? Math.max(0, 100 - Math.abs(r.waking_pulse - 75) * 2) : 50;
    const postmealPulseClose = r.postmeal_pulse ? Math.max(0, 100 - Math.abs(r.postmeal_pulse - 82) * 2) : 50;
    
    const dailyGQ = Math.round((wakingTempClose + postmealTempClose + wakingPulseClose + postmealPulseClose) / 4);
    
    return {
      date: format(parseISO(r.date), 'MMM d'),
      fullDate: r.date,
      gq: Math.min(100, Math.max(0, dailyGQ)),
    };
  });

  if (data.length < 2) return null;

  return (
    <div>
      <h3 className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text2)' }}>
        GQ Trend
      </h3>
      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--text3)', fontFamily: 'Jost' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine y={50} stroke="rgba(237,228,206,0.08)" strokeDasharray="4 4" />
          <ReferenceLine y={70} stroke="rgba(228,168,60,0.2)" strokeDasharray="4 4" />
          <ReferenceLine y={90} stroke="rgba(122,174,122,0.2)" strokeDasharray="4 4" />
          <Line 
            type="monotone" 
            dataKey="gq" 
            stroke="#C8841A" 
            strokeWidth={2} 
            dot={{ r: 2, fill: '#C8841A' }} 
            activeDot={{ r: 4 }} 
            connectNulls 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}