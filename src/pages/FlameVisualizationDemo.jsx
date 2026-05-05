import FlameVisualization from '@/components/FlameVisualization';
import { useState } from 'react';

export default function FlameVisualizationDemo() {
  const [gq, setGq] = useState(74);

  return (
    <div style={{ background: '#060709', minHeight: '100vh', padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3rem' }}>
      
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
        <p style={{ color: 'rgba(237,228,206,0.4)', fontFamily: 'Jost', fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Live — drag to explore</p>
        <FlameVisualization gq={gq} />
        <div style={{ fontSize: 48, fontFamily: 'Cinzel', color: gq >= 90 ? '#F8E880' : gq >= 70 ? '#E8821A' : '#A01A10' }}>{gq}</div>
        <div style={{ fontSize: 13, fontFamily: 'Cinzel', letterSpacing: '0.2em', textTransform: 'uppercase', color: gq >= 90 ? '#F8E880' : gq >= 70 ? '#E8821A' : '#A01A10' }}>
          {gq >= 90 ? 'Ascending' : gq >= 70 ? 'Kindling' : 'Dormant'}
        </div>
        <input type="range" min="0" max="100" value={gq} onChange={e => setGq(Number(e.target.value))} style={{ width: 280, accentColor: '#C8841A' }} />
      </div>

      <div style={{ height: 1, width: 320, background: 'rgba(237,228,206,0.06)' }} />

      <p style={{ color: 'rgba(237,228,206,0.2)', fontFamily: 'Jost', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Three states</p>

      <div style={{ display: 'flex', gap: '3rem', alignItems: 'flex-end', justifyContent: 'center' }}>
        {[30, 74, 95].map(v => (
          <div key={v} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <FlameVisualization gq={v} />
            <div style={{ fontFamily: 'Cinzel', fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: v >= 90 ? '#F8E880' : v >= 70 ? '#E8821A' : '#A01A10' }}>
              {v >= 90 ? 'Ascending' : v >= 70 ? 'Kindling' : 'Dormant'}
            </div>
            <div style={{ fontFamily: 'Jost', fontSize: 10, color: 'rgba(237,228,206,0.2)' }}>GQ {v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}