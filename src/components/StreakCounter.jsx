import { differenceInCalendarDays, parseISO, subDays, format } from 'date-fns';

function calculateStreak(readings) {
  if (!readings || readings.length === 0) return 0;
  const dates = [...new Set(readings.map(r => r.date))].sort((a, b) => b.localeCompare(a));
  const today = format(new Date(), 'yyyy-MM-dd');
  const yesterday = format(subDays(new Date(), 1), 'yyyy-MM-dd');

  // Must have logged today or yesterday to have an active streak
  if (dates[0] !== today && dates[0] !== yesterday) return 0;

  let streak = 1;
  for (let i = 1; i < dates.length; i++) {
    const diff = differenceInCalendarDays(parseISO(dates[i - 1]), parseISO(dates[i]));
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

export default function StreakCounter({ readings }) {
  const streak = calculateStreak(readings);
  if (streak === 0) return null;

  return (
    <div
      className="flex items-center gap-3 px-4 py-3"
      style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}
    >
      <div className="font-cinzel font-bold text-2xl" style={{ color: '#E4A83C' }}>{streak}</div>
      <div>
        <div className="font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text2)' }}>
          Day streak
        </div>
        <div className="font-jost text-xs" style={{ color: 'var(--text3)' }}>
          {streak >= 14 ? 'Unwavering.' : streak >= 7 ? 'Building momentum.' : 'Keep going.'}
        </div>
      </div>
      <div className="ml-auto flex gap-1">
        {Array.from({ length: Math.min(streak, 7) }).map((_, i) => (
          <span
            key={i}
            className="inline-block w-2.5 h-2.5 rounded-full transition-all"
            title={`Day ${i + 1} of ${streak}`}
            style={{ backgroundColor: i < 7 ? (i === streak - 1 || (streak > 7 && i === 6) ? 'var(--amber2)' : 'rgba(200,132,26,0.4)') : 'transparent' }}
          />
        ))}
      </div>
    </div>
  );
}