import { Lock } from 'lucide-react';

export default function PremiumTeaser() {
  return (
    <div
      className="rounded-lg overflow-hidden relative"
      style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--line)' }}>
        <span className="font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text2)' }}>
          Trends
        </span>
        <div
          className="flex items-center gap-1.5 px-2 py-0.5"
          style={{ backgroundColor: 'rgba(200,132,26,0.1)', border: '1px solid rgba(200,132,26,0.25)' }}
        >
          <Lock size={10} style={{ color: '#E4A83C' }} />
          <span className="font-jost text-xs tracking-widest uppercase" style={{ color: '#E4A83C' }}>Unlock with Premium</span>
        </div>
      </div>

      {/* Blurred mockup content */}
      <div className="relative px-5 py-4" style={{ filter: 'blur(3px)', pointerEvents: 'none', userSelect: 'none' }}>
        <div className="space-y-3">
          {[
            { label: 'Meal timing vs post-meal temp', val: '+0.4°C avg when eating before 10am' },
            { label: 'Sleep duration vs waking temp', val: 'Strong correlation detected (7+ days)' },
            { label: 'Week-over-week GQ trend', val: '↑ 64 → 71 · Kindling strengthening' },
            { label: '30-day pattern stability', val: 'Pulse SD improving · 8.2 → 5.1 bpm' },
          ].map(({ label, val }) => (
            <div key={label} className="flex justify-between items-center py-2" style={{ borderBottom: '1px solid var(--line)' }}>
              <span className="font-jost text-xs" style={{ color: 'var(--text2)' }}>{label}</span>
              <span className="font-jost text-xs font-medium" style={{ color: '#E4A83C' }}>{val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Overlay CTA */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ background: 'linear-gradient(to bottom, transparent 10%, rgba(6,7,14,0.85) 50%)' }}
      >
        <div className="text-center px-6 mt-8">
          <p className="font-cormorant italic text-lg mb-1" style={{ color: 'var(--text)' }}>
            Correlations unlock with Premium
          </p>
          <p className="font-jost text-xs leading-relaxed mb-4" style={{ color: 'var(--text2)' }}>
            Meal timing, sleep patterns, 30/90-day windows, and personalised recommendations to move your GQ.
          </p>
          <button
            className="px-5 py-2 rounded font-jost text-xs tracking-widest uppercase transition-all"
            style={{
              backgroundColor: 'rgba(200,132,26,0.15)',
              color: '#E4A83C',
              border: '1px solid rgba(200,132,26,0.35)',
            }}
          >
            Coming soon
          </button>
        </div>
      </div>
    </div>
  );
}