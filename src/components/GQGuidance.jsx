import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function GQGuidance({ band }) {
  const [open, setOpen] = useState(false);

  const guidance = {
    Dormant: {
      title: 'Rising from Dormant',
      tips: [
        'Eat real food every 3-4 hours (carbs, protein, salt)',
        'Prioritize sleep (aim for 7-9 hours consistently)',
        'Stay warm; avoid cold exposure',
        'Reduce stressful activity; rest matters more than exercise',
        'Log consistently (this reveals what shifts your readings)'
      ],
      emphasis: 'Your body is running on stress chemistry. Food, rest, and warmth are your primary medicines.'
    },
    Kindling: {
      title: 'Building Momentum',
      tips: [
        'Maintain meal timing (every 3-4 hours)',
        'Include adequate carbohydrates and salt',
        'Protect your sleep (it drives metabolic improvement)',
        'Add gentle movement (walking, light activity)',
        'Watch for consistency (small habits compound here)'
      ],
      emphasis: 'The metabolic fire is catching. What you do now determines how fast it grows.'
    },
    Ascending: {
      title: 'Sustaining the Ascent',
      tips: [
        'Maintain stable eating patterns and sleep',
        'Include moderate, enjoyable activity',
        'Listen to your body; it will tell you if something shifts',
        'Log to catch early drops before they become patterns'
      ],
      emphasis: 'You\'ve built something real. Keep protecting it.'
    }
  };

  const data = guidance[band];
  if (!data) return null;

  const colors = {
    Dormant: '#E07070',
    Kindling: '#E4A83C',
    Ascending: '#7AAE7A'
  };

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{
        backgroundColor: `${colors[band]}15`,
        border: `1px solid ${colors[band]}40`
      }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3 transition-all"
        style={{
          backgroundColor: open ? `${colors[band]}25` : 'transparent',
          color: colors[band]
        }}
      >
        <h3 className="font-cinzel text-sm tracking-widest uppercase">
          {data.title}
        </h3>
        <ChevronDown
          size={16}
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease',
            flexShrink: 0,
            marginLeft: '1rem'
          }}
        />
      </button>
      
      {open && (
        <div className="px-5 pb-4 pt-2" style={{ borderTop: `1px solid ${colors[band]}40` }}>
          <ul className="space-y-2 mb-4">
            {data.tips.map((tip, i) => (
              <li key={i} className="flex gap-3">
                <span style={{ color: colors[band], fontWeight: 'bold' }}>•</span>
                <span className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
                  {tip}
                </span>
              </li>
            ))}
          </ul>

          <p className="font-cormorant italic text-base" style={{ color: 'var(--text)' }}>
            {data.emphasis}
          </p>
        </div>
      )}
    </div>
  );
}