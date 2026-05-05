import { useEffect, useRef } from 'react';

const flamePath = (cx, baseY, width, height) => {
  const w = width / 2;
  const tip = baseY - height;
  const mid = baseY - height * 0.45;
  const upper = baseY - height * 0.72;
  return `M ${cx} ${baseY} C ${cx - w * 1.3} ${baseY - height * 0.12}, ${cx - w * 1.1} ${mid}, ${cx - w * 0.35} ${upper} C ${cx - w * 0.1} ${tip + 8}, ${cx} ${tip}, ${cx} ${tip} C ${cx} ${tip}, ${cx + w * 0.1} ${tip + 8}, ${cx + w * 0.35} ${upper} C ${cx + w * 1.1} ${mid}, ${cx + w * 1.3} ${baseY - height * 0.12}, ${cx} ${baseY} Z`;
};

const STATES = {
  dormant: {
    swayDuration: '6s',
    swayAngle: '1.5deg',
    layers: [
      { d: flamePath(0, 60, 36, 60), fill: '#3a0604', opacity: 1 },
      { d: flamePath(0, 55, 28, 55), fill: '#7a1008', opacity: 0.9 },
      { d: flamePath(0, 48, 20, 48), fill: '#A01A10', opacity: 0.6 },
    ],
    viewBox: '-40 -70 80 140',
  },
  kindling: {
    swayDuration: '2.8s',
    swayAngle: '3deg',
    layers: [
      { d: flamePath(0, 90, 64, 120), fill: '#5a1e04', opacity: 1 },
      { d: flamePath(0, 85, 56, 110), fill: '#C04A08', opacity: 0.95 },
      { d: flamePath(0, 78, 48, 100), fill: '#D4600A', opacity: 0.92 },
      { d: flamePath(0, 68, 40, 80), fill: '#E8821A', opacity: 0.85 },
      { d: flamePath(0, 55, 24, 50), fill: '#F0A030', opacity: 0.6, flicker: true },
    ],
    viewBox: '-55 -130 110 210',
  },
  ascending: {
    swayDuration: '5s',
    swayAngle: '1deg',
    layers: [
      { d: flamePath(0, 120, 110, 240), fill: '#5a1e04', opacity: 0.9 },
      { d: flamePath(0, 115, 96, 220), fill: '#C04A08', opacity: 0.95 },
      { d: flamePath(0, 108, 88, 200), fill: '#D4600A', opacity: 0.95 },
      { d: flamePath(0, 98, 80, 180), fill: '#E8821A', opacity: 0.95 },
      { d: flamePath(0, 85, 72, 160), fill: '#F0A030', opacity: 0.9 },
      { d: flamePath(0, 70, 60, 140), fill: '#F8C040', opacity: 0.88 },
      { d: flamePath(0, 54, 48, 110), fill: '#F8E880', opacity: 0.88 },
      { d: flamePath(0, 40, 36, 80), fill: '#FBF0A8', opacity: 0.86 },
      { d: flamePath(0, 28, 24, 60), fill: '#FFF8D0', opacity: 0.82 },
      { d: flamePath(0, 16, 12, 30), fill: '#FFFDF0', opacity: 0.7 },
    ],
    viewBox: '-75 -195 150 310',
  },
};

export default function FlameVisualization({ gq = 74 }) {
  const state = gq >= 90 ? 'ascending' : gq >= 70 ? 'kindling' : 'dormant';
  const s = STATES[state];

  const animId = `sway-${state}`;
  const glowId = `glow-${state}`;
  const flickerId = `flicker-${state}`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <style>{`
        @keyframes ${animId} {
          0%,100% { transform: rotate(-${s.swayAngle}); }
          50% { transform: rotate(${s.swayAngle}); }
        }
        @keyframes ${glowId} {
          0%,100% { opacity: 0.5; }
          50% { opacity: 0.85; }
        }
        @keyframes ${flickerId} {
          0%,100% { opacity: 0.6; transform: scaleY(1); }
          33% { opacity: 0.3; transform: scaleY(0.88); }
          66% { opacity: 0.7; transform: scaleY(1.06); }
        }
        @keyframes breathe {
          0%,100% { transform: scaleY(1); }
          50% { transform: scaleY(1.03); }
        }
      `}</style>

      <svg
        width="100%"
        viewBox={s.viewBox}
        style={{ maxWidth: state === 'ascending' ? 160 : state === 'kindling' ? 110 : 80, overflow: 'visible' }}
      >
        {/* Flame body */}
        <g style={{
          transformOrigin: 'center bottom',
          animation: `${animId} ${s.swayDuration} ease-in-out infinite, breathe ${state === 'ascending' ? '4s' : '2.2s'} ease-in-out infinite`,
        }}>
          {s.layers.map((layer, i) => (
            <path
              key={i}
              d={layer.d}
              fill={layer.fill}
              opacity={layer.opacity}
              style={layer.flicker ? {
                transformOrigin: 'center bottom',
                animation: `${flickerId} 1.4s ease-in-out infinite`,
              } : {}}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}