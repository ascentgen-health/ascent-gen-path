import { useState, useEffect } from 'react';

const QUOTES = [
  {
    text: "The centers of degeneration can become centers of regeneration.",
    author: "Ray Peat",
    context: null,
  },
  {
    text: "Thyroid hormone is needed for everything — growth, repair, immunity, reproduction, thought.",
    author: "Ray Peat",
    context: "Generative Metabolism",
  },
  {
    text: "The body temperature is a fairly reliable indicator of the metabolic rate.",
    author: "Ray Peat",
    context: "Temperature & Metabolism",
  },
  {
    text: "Carbon dioxide is the main regulator of the body's biochemistry.",
    author: "Ray Peat",
    context: "CO₂ & Oxidative Metabolism",
  },
  {
    text: "The resting pulse rate is a useful indicator of thyroid function and adrenal activity.",
    author: "Ray Peat",
    context: "Pulse as Signal",
  },
  {
    text: "Good nutrition is that which supports active metabolism.",
    author: "Ray Peat",
    context: "Bioenergetics",
  },
  {
    text: "Stress and adaptation involve the use of stored energy. When that energy is used faster than it is replaced, the organism ages.",
    author: "Ray Peat",
    context: "Generative Energy",
  },
  {
    text: "The oxidative metabolism creates structure as it creates energy.",
    author: "Ray Peat",
    context: "Oxidative Metabolism",
  },
];

export default function QuoteBlock() {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx(i => (i + 1) % QUOTES.length);
        setVisible(true);
      }, 600);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  const q = QUOTES[idx];

  return (
    <div
      className="rounded-lg px-6 py-5 text-center relative overflow-hidden"
      style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}
    >
      {/* Subtle gold divider */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <div className="h-px w-8" style={{ background: 'rgba(200,132,26,0.4)' }} />
        <span className="font-jost text-xs tracking-widest" style={{ color: 'rgba(200,132,26,0.6)' }}>✦</span>
        <div className="h-px w-8" style={{ background: 'rgba(200,132,26,0.4)' }} />
      </div>

      <div
        style={{
          transition: 'opacity 0.6s ease',
          opacity: visible ? 1 : 0,
        }}
      >
        <p
          className="font-cormorant italic text-xl leading-relaxed mb-3"
          style={{ color: 'var(--text)' }}
        >
          "{q.text}"
        </p>
        <div className="flex items-center justify-center gap-2">
          <span className="font-jost text-xs tracking-widest uppercase" style={{ color: '#E4A83C' }}>
            {q.author}
          </span>
          {q.context && (
            <>
              <span style={{ color: 'var(--text3)' }}>·</span>
              <span className="font-jost text-xs" style={{ color: 'var(--text3)' }}>{q.context}</span>
            </>
          )}
        </div>
      </div>

      {/* Navigation dots */}
      <div className="flex justify-center gap-1.5 mt-4">
        {QUOTES.map((_, i) => (
          <button
            key={i}
            onClick={() => { setVisible(false); setTimeout(() => { setIdx(i); setVisible(true); }, 300); }}
            className="rounded-full transition-all"
            style={{
              width: i === idx ? 16 : 5,
              height: 5,
              backgroundColor: i === idx ? '#C8841A' : 'rgba(200,132,26,0.2)',
            }}
          />
        ))}
      </div>
    </div>
  );
}