import { BAND_COLORS, BAND_DESCRIPTIONS } from '@/lib/gq';

export default function GQGauge({ gqResult }) {
  if (!gqResult) return null;

  const { gq, band, pattern, daysLogged } = gqResult;
  const colors = BAND_COLORS[band];
  const bandColor =
    band === 'Ascending' ? '#7AAE7A' : band === 'Kindling' ? '#E4A83C' : '#E07070';

  // Three band segments: Dormant 0-69, Kindling 70-89, Ascending 90-100
  const segments = [
    { label: 'Dormant',   range: '0–69',   color: '#E07070', width: 69 },
    { label: 'Kindling',  range: '70–89',  color: '#E4A83C', width: 20 },
    { label: 'Ascending', range: '90–100', color: '#7AAE7A', width: 11 },
  ];
  const totalWidth = 100;
  const markerLeft = `${gq}%`;

  return (
    <div className="flex flex-col items-center w-full">

      {/* Big score */}
      <div className="text-center mb-2">
        <div
          className="font-cinzel font-bold leading-none"
          style={{
            fontSize: 96,
            color: bandColor,
            textShadow: `0 0 60px ${bandColor}40, 0 0 20px ${bandColor}25`,
            letterSpacing: '-0.02em',
          }}
        >
          {gq}
        </div>
        <div
          className="font-jost tracking-[0.4em] uppercase text-xs mt-1"
          style={{ color: 'rgba(237,228,206,0.35)', letterSpacing: '0.4em' }}
        >
          Generative Quotient
        </div>
      </div>

      {/* Band strip */}
      <div className="w-full max-w-xs mt-5 mb-1 px-2">
        {/* Track */}
        <div className="relative h-1 rounded-full overflow-visible" style={{ backgroundColor: 'rgba(237,228,206,0.06)' }}>
          {/* Filled portion */}
          <div
            className="absolute left-0 top-0 h-full rounded-full transition-all duration-700"
            style={{
              width: markerLeft,
              background: `linear-gradient(to right, ${bandColor}55, ${bandColor})`,
              boxShadow: `0 0 8px ${bandColor}80`,
            }}
          />
          {/* Band boundary marks */}
          <div className="absolute top-1/2 -translate-y-1/2 w-px h-3" style={{ left: '70%', backgroundColor: 'rgba(237,228,206,0.2)' }} />
          <div className="absolute top-1/2 -translate-y-1/2 w-px h-3" style={{ left: '90%', backgroundColor: 'rgba(237,228,206,0.2)' }} />

          {/* Score dot */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border-2 transition-all duration-700"
            style={{
              left: markerLeft,
              backgroundColor: bandColor,
              borderColor: 'var(--panel)',
              boxShadow: `0 0 10px ${bandColor}`,
            }}
          />
        </div>

        {/* Band labels */}
        <div className="flex justify-between mt-2 px-0">
          <span className="font-jost text-xs" style={{ color: 'rgba(224,112,112,0.5)' }}>Dormant</span>
          <span className="font-jost text-xs" style={{ color: 'rgba(228,168,60,0.5)', marginLeft: '46%' }}>Kindling</span>
          <span className="font-jost text-xs" style={{ color: 'rgba(122,174,122,0.5)' }}>Ascending</span>
        </div>
      </div>

      {/* Band badge + pattern */}
      <div className="mt-6 text-center w-full px-4">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, ${bandColor}30)` }} />
          <div
            className="px-4 py-1 font-jost text-xs tracking-[0.2em] uppercase"
            style={{
              backgroundColor: colors.bg,
              color: bandColor,
              border: `1px solid ${bandColor}40`,
            }}
          >
            {band}
          </div>
          <div className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${bandColor}30)` }} />
        </div>

        <div className="font-cormorant italic text-xl mb-2" style={{ color: 'var(--text)' }}>
          {pattern}
        </div>

        <p className="font-jost text-sm leading-relaxed mx-auto max-w-xs" style={{ color: 'var(--text2)' }}>
          {BAND_DESCRIPTIONS[band]}
        </p>

        <p className="font-jost text-xs mt-3" style={{ color: 'var(--text3)' }}>
          {daysLogged} day{daysLogged !== 1 ? 's' : ''} of data
        </p>
      </div>
    </div>
  );
}