import { useState } from 'react';
import LogReading from '@/pages/LogReading';
import History from '@/pages/History';

export default function Records() {
  const [tab, setTab] = useState('log');

  return (
    <div>
      {/* Tab bar */}
      <div
        className="flex sticky top-0 z-10"
        style={{ backgroundColor: 'var(--panel)', borderBottom: '1px solid var(--line)' }}
      >
        {[
          { key: 'log', label: "Today" },
          { key: 'history', label: "History" },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className="flex-1 py-3 font-jost text-sm tracking-widest uppercase transition-all"
            style={{
              color: tab === key ? '#E4A83C' : 'var(--text3)',
              borderBottom: tab === key ? '2px solid #C8841A' : '2px solid transparent',
              backgroundColor: 'transparent',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 'log' ? <LogReading /> : <History />}
    </div>
  );
}