import { BAND_DESCRIPTIONS } from '@/lib/gq';

export default function GQGaugeAscent({ gqResult }) {
  if (!gqResult) return null;

  const { gq, band, pattern, daysLogged } = gqResult;
  const bandColor =
    band === 'Ascending' ? '#7AAE7A' : band === 'Kindling' ? '#E4A83C' : '#E07070';

  // Mountain ascent visualization: three zones from base to peak
  // Dormant 0-69 (base), Kindling 70-89 (climb), Ascending 90-100 (peak)
  const zones = [
    { name: 'Dormant',   range: '0–69',   color: '#E07070', bottom: 0,  height: 69 },
    { name: 'Kindling',  range: '70–89',  color: '#E4A83C', bottom: 69, height: 20 },
    { name: 'Ascending', range: '90–100', color: '#7AAE7A', bottom: 89, height: 11 },
  ];

  const heightPercent = (gq / 100) * 100;

  return (
    <div className="flex flex-col items-center w-full h-full justify-center gap-6 py-4">
      {/* Vertical mountain gauge */}
      <div className="flex flex-col items-center gap-2 h-64">
        {/* Mountain container */}
        <div className="relative h-60 w-32 flex items-end justify-center">
          {/* Background zones */}
          {zones.map(zone => (
            <div
              key={zone.name}
              className="absolute w-full"
              style={{
                bottom: `${zone.bottom}%`,
                height: `${zone.height}%`,
                backgroundColor: `${zone.color}15`,
                borderTop: `1px solid ${zone.color}30`,
              }}
            />
          ))}

          {/* Filled portion (ascent) */}
          <div
            className="absolute bottom-0 w-full transition-all duration-700 flex items-end justify-center rounded-t-2xl overflow-hidden"
            style={{
              height: `${heightPercent}%`,
              background: `linear-gradient(to top, ${bandColor}40, ${bandColor}15)`,
              boxShadow: `0 0 20px ${bandColor}60, inset 0 2px 8px ${bandColor}40`,
            }}
          >
            {/* Glow effect inside */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background: `linear-gradient(to right, transparent, ${bandColor}, transparent)`,
                animation: 'pulse 3s ease-in-out infinite',
              }}
            />
          </div>

          {/* Zone labels on left */}
          <div className="absolute left-0 -translate-x-full h-full w-12 flex flex-col justify-between py-2 text-right pr-2">
            {[...zones].reverse().map(zone => (
              <span
                key={zone.name}
                className="font-jost text-xs"
                style={{ color: `${zone.color}60`, height: `${zone.height}%`, display: 'flex', alignItems: 'center' }}
              >
                {zone.name}
              </span>
            ))}
          </div>

          {/* Peak marker */}
          {gq >= 90 && (
            <div
              className="absolute -top-3 left-1/2 -translate-x-1/2 animate-bounce"
              style={{
                animation: 'bounce 2s infinite',
              }}
            >
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: '#7AAE7A',
                  boxShadow: '0 0 12px #7AAE7A',
                }}
              />
            </div>
          )}

          {/* Score dot at current height */}
          <div
            className="absolute right-0 translate-x-full transition-all duration-700 flex items-center gap-2"
            style={{
              bottom: `${heightPercent}%`,
              transform: 'translateY(50%)',
            }}
          >
            <div
              className="w-2 h-2 rounded-full transition-all"
              style={{
                backgroundColor: bandColor,
                boxShadow: `0 0 8px ${bandColor}`,
              }}
            />
          </div>
        </div>

        {/* Big score below */}
        <div className="text-center mt-2">
          <div
            className="font-cinzel font-bold"
            style={{
              fontSize: 56,
              color: bandColor,
              textShadow: `0 0 40px ${bandColor}40, 0 0 20px ${bandColor}25`,
              letterSpacing: '-0.02em',
              lineHeight: 1,
            }}
          >
            {gq}
          </div>
        </div>
      </div>

      {/* Band + pattern info */}
      <div className="text-center w-full max-w-xs">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, ${bandColor}30)` }} />
          <div
            className="px-3 py-1 font-jost text-xs tracking-[0.2em] uppercase"
            style={{
              backgroundColor: `${bandColor}15`,
              color: bandColor,
              border: `1px solid ${bandColor}40`,
            }}
          >
            {band}
          </div>
          <div className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${bandColor}30)` }} />
        </div>

        <div className="font-cormorant italic text-lg mb-2" style={{ color: 'var(--text)' }}>
          {pattern}
        </div>

        <p className="font-jost text-xs leading-relaxed" style={{ color: 'var(--text2)' }}>
          {BAND_DESCRIPTIONS[band]}
        </p>

        <p className="font-jost text-xs mt-2" style={{ color: 'var(--text3)' }}>
          {daysLogged} day{daysLogged !== 1 ? 's' : ''} logged
        </p>
      </div>
    </div>
  );
}