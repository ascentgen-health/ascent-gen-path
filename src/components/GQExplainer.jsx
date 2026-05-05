import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function GQExplainer({ defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className="overflow-hidden text-left"
      style={{ borderTop: '1px solid var(--line)' }}
    >
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-2 py-4 transition-all"
        style={{ color: 'var(--text2)' }}
      >
        <span className="font-jost text-xs tracking-widest uppercase" style={{ color: 'rgba(200,132,26,0.7)' }}>
          How is GQ calculated?
        </span>
        <ChevronDown
          size={13}
          style={{
            color: 'rgba(200,132,26,0.5)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease',
          }}
        />
      </button>

      {open && (
        <div className="px-2 pb-6 space-y-6">
          {/* What is GQ */}
          <p className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
            Your Generative Quotient (GQ) is a 0–100 index of how closely and consistently your
            waking and post-meal temperature and pulse align with a warm, generative metabolic state —
            averaged over your selected window.
          </p>

          {/* Formula */}
          <div>
            <h4 className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: '#E4A83C' }}>
              The Formula
            </h4>
            <div className="space-y-3">
              {[
                { label: 'Temperature closeness', pct: '30%', desc: 'How near your avg waking & post-meal temps are to 97.8°F / 98.6°F (36.6°C / 37.0°C)' },
                { label: 'Pulse closeness', pct: '30%', desc: 'How near your avg waking & post-meal pulse are to 75 / 82 bpm' },
                { label: 'Stability', pct: '40%', desc: 'How consistent your readings are day to day — the largest single factor' },
              ].map(({ label, pct, desc }) => (
                <div key={label} className="flex gap-4 items-start">
                  <div className="font-cinzel text-base font-bold shrink-0" style={{ color: '#C8841A', minWidth: 40 }}>
                    {pct}
                  </div>
                  <div>
                    <div className="font-jost text-sm font-medium" style={{ color: 'var(--text)' }}>{label}</div>
                    <div className="font-jost text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text3)' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bands */}
          <div>
            <h4 className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: '#E4A83C' }}>
              The Three Bands
            </h4>
            <div className="space-y-3">
              {[
                { band: 'Dormant', range: '0–69', desc: 'Cold and/or unstable readings. Stress chemistry — cortisol, adrenaline — tends to dominate, suppressing the generative signal.', color: '#E07070' },
                { band: 'Kindling', range: '70–89', desc: 'Warming and steadying. The generative fire is catching — consistency now does more than any single intervention.', color: '#E4A83C' },
                { band: 'Ascending', range: '90–100', desc: 'Warm, steady, coherent. Energy supports repair, creativity, and life. The job is to maintain, not chase extremes.', color: '#7AAE7A' },
              ].map(({ band, range, desc, color }) => (
                <div key={band} className="flex gap-4 items-start">
                  <div
                    className="font-cinzel text-xs shrink-0 px-2 py-1"
                    style={{ color, border: `1px solid ${color}40`, backgroundColor: `${color}15`, minWidth: 64, textAlign: 'center' }}
                  >
                    {range}
                  </div>
                  <div>
                    <div className="font-jost text-sm font-medium" style={{ color: 'var(--text)' }}>{band}</div>
                    <div className="font-jost text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--text3)' }}>{desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Stress & Cortisol */}
          <div style={{ borderTop: '1px solid var(--line)', paddingTop: '1.25rem' }}>
            <h4 className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: '#E4A83C' }}>
              Stress, Cortisol & Your Readings
            </h4>
            <div className="space-y-3 font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
              <p>
                Chronic stress elevates cortisol, which suppresses thyroid conversion and lowers cellular
                energy production. The immediate result: lower waking temperature, a blunted post-meal
                rise, and a nervous, elevated, or erratic pulse.
              </p>
              <p>
                This is why <span style={{ color: 'var(--text)' }}>stability is weighted most heavily in GQ</span>.
                Erratic readings — even if the average looks acceptable — often signal a stress-driven
                pattern where the body is running on alarm chemistry rather than generative metabolism.
              </p>
              <p>
                A consistently low waking temp paired with a high or variable pulse is a classic
                cortisol signature. As stress burden drops and oxidative metabolism improves,
                temperatures rise, pulse settles, and readings become more consistent — your GQ moves.
              </p>
            </div>
          </div>

          <p className="font-cormorant italic text-base leading-relaxed" style={{ color: 'var(--text3)' }}>
            GQ is a compass, not a diagnosis. It traces direction.
          </p>
        </div>
      )}
    </div>
  );
}