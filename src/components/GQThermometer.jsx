import { BAND_DESCRIPTIONS } from '@/lib/gq';

export default function GQThermometer({ gqResult }) {
  if (!gqResult) return null;

  const { gq, band, pattern } = gqResult;
  
  const bandColor =
    gq === 0 ? '#FFFFFF' : band === 'Ascending' ? '#7AAE7A' : band === 'Kindling' ? '#E4A83C' : '#E07070';

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Main symmetrical composition: gauge & number as equal visual anchors */}
      <div className="flex items-center justify-center gap-12 w-full">
        {/* Left: Gauge + Band */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-14 h-64">
            <div
              className="absolute inset-0"
              style={{
                border: '1.5px solid rgba(237,228,206,0.15)',
                background: 'linear-gradient(90deg, rgba(237,228,206,0.01) 0%, rgba(237,228,206,0.03) 50%, rgba(237,228,206,0.01) 100%)',
              }}
            >
              <div
                className="absolute bottom-0 left-0 right-0 transition-all duration-700"
                style={{
                  height: `${gq * 2.56}px`,
                  backgroundColor: bandColor,
                  opacity: 0.75,
                }}
              />
            </div>
          </div>
          <span className="font-jost text-xs tracking-wider uppercase text-center" style={{ color: bandColor, fontWeight: 500 }}>
            {band}
          </span>
          {pattern && pattern !== band && (
            <span className="font-cormorant italic text-sm text-center" style={{ color: 'var(--text2)' }}>
              {pattern}
            </span>
          )}
        </div>

        {/* Center separator line */}
        <div className="h-64 w-px" style={{ background: 'linear-gradient(to bottom, transparent, rgba(200,132,26,0.2), transparent)' }} />

        {/* Right: GQ Number + Pattern */}
        <div className="flex flex-col items-center gap-3 w-full">
          <div className="flex flex-col items-center">
            <span className="font-jost text-xs tracking-[0.25em] uppercase mb-2" style={{ color: 'var(--text3)' }}>
              Generative Quotient
            </span>
            <div
              className="font-cinzel font-bold leading-none"
              style={{
                fontSize: 96,
                color: bandColor,
                letterSpacing: '-0.05em',
              }}
            >
              {gq}
            </div>
          </div>
          <div className="flex flex-col items-center gap-2 w-full">
            <div className="font-cormorant italic text-lg" style={{ color: 'var(--text)' }}>
              {pattern}
            </div>
            <p className="font-jost text-xs leading-relaxed max-w-lg" style={{ color: 'var(--text2)' }}>
              {BAND_DESCRIPTIONS[band]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}