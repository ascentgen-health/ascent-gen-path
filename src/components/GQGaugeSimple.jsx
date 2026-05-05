import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { BAND_DESCRIPTIONS } from '@/lib/gq';

export default function GQGaugeSimple({ gqResult }) {
  const [expandPattern, setExpandPattern] = useState(false);

  if (!gqResult) return null;

  const { gq, band, pattern, daysLogged } = gqResult;
  const bandColor =
    band === 'Ascending' ? '#7AAE7A' : band === 'Kindling' ? '#E4A83C' : '#E07070';

  // Simplified period viz: just the filled bar for current period
  const fillPercent = (gq / 100) * 100;

  return (
    <div className="flex flex-col items-center gap-6 py-4">
      {/* Score + label */}
      <div className="text-center">
        <div
          className="font-cinzel font-bold leading-none"
          style={{
            fontSize: 96,
            color: bandColor,
            textShadow: `0 0 40px ${bandColor}60`,
            letterSpacing: '-0.02em',
          }}
        >
          {gq}
        </div>
        <div className="font-jost text-xs tracking-[0.3em] uppercase mt-2" style={{ color: 'var(--text2)' }}>
          Generative Quotient
        </div>
      </div>



      {/* Band badge */}
      <div
        className="px-4 py-1.5 font-jost text-xs tracking-[0.2em] uppercase"
        style={{
          backgroundColor: `${bandColor}15`,
          color: bandColor,
          border: `1px solid ${bandColor}40`,
        }}
      >
        {band}
      </div>

      {/* Pattern (collapsible) */}
      <button
        onClick={() => setExpandPattern(!expandPattern)}
        className="w-full max-w-xs transition-all"
      >
        <div className="text-center mb-2">
          <div className="font-cormorant italic text-lg" style={{ color: 'var(--text)' }}>
            {pattern}
          </div>
        </div>
        {expandPattern && (
          <div
            className="px-4 py-3 rounded text-sm leading-relaxed"
            style={{ backgroundColor: 'rgba(237,228,206,0.03)', color: 'var(--text2)' }}
          >
            {BAND_DESCRIPTIONS[band]}
          </div>
        )}
        <div className="flex items-center justify-center mt-2">
          <ChevronDown
            size={14}
            style={{
              color: 'var(--text3)',
              transform: expandPattern ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.3s ease',
            }}
          />
        </div>
      </button>

      {/* Days logged */}
      <p className="font-jost text-xs" style={{ color: 'var(--text3)' }}>
        {daysLogged} day{daysLogged !== 1 ? 's' : ''} logged
      </p>
    </div>
  );
}