import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { format, parseISO } from 'date-fns';
import { Check, Copy } from 'lucide-react';

const StatCard = ({ label, value }) => (
  <div
    className="flex-1 px-5 py-4"
    style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}
  >
    <div className="font-jost text-xs tracking-widest uppercase mb-2" style={{ color: 'var(--text3)' }}>
      {label}
    </div>
    <div className="font-cinzel text-3xl" style={{ color: '#E4A83C' }}>
      {value ?? '—'}
    </div>
  </div>
);

export default function Admin() {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  useEffect(() => {
    if (!userLoading && user && user.role !== 'admin') {
      navigate('/', { replace: true });
    }
  }, [user, userLoading, navigate]);

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => base44.functions.invoke('adminGetStats', {}).then(r => r.data),
    enabled: !!user && user.role === 'admin',
  });

  if (userLoading || !user || user.role !== 'admin') return null;

  const waitlist = stats?.waitlist ?? [];
  const userActivity = stats?.userActivity ?? [];

  const handleCopyEmails = () => {
    const emails = waitlist.map(r => r.email).join('\n');
    navigator.clipboard.writeText(emails);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      {/* Header */}
      <div className="mb-10 flex items-center gap-4">
        <div className="w-px h-10 shrink-0" style={{ background: 'linear-gradient(to bottom, transparent, #C8841A, transparent)' }} />
        <div>
          <h1 className="font-cinzel text-xl tracking-widest uppercase" style={{ color: 'var(--text)' }}>Admin</h1>
          <p className="font-cormorant italic text-lg leading-snug" style={{ color: 'var(--text2)' }}>
            Founder dashboard
          </p>
        </div>
      </div>

      {statsLoading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: '#C8841A', borderTopColor: 'transparent' }} />
        </div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="flex gap-3 mb-8 flex-wrap">
            <StatCard label="Total users" value={stats?.totalUsers ?? 0} />
            <StatCard label="Active (7D)" value={stats?.activeUsers7D ?? 0} />
            <StatCard label="Waitlist" value={waitlist.length} />
          </div>

          {/* Premium Waitlist Panel */}
          <div className="mb-8" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--line)' }}>
              <span className="font-cinzel text-sm tracking-widest uppercase" style={{ color: 'var(--text)' }}>
                Premium Waitlist
              </span>
              {waitlist.length > 0 && (
                <button
                  onClick={handleCopyEmails}
                  className="flex items-center gap-2 px-3 py-1.5 font-jost text-xs tracking-widest uppercase transition-all"
                  style={{ border: '1px solid var(--line)', color: copied ? '#7AAE7A' : 'var(--text2)' }}
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  {copied ? 'Copied' : 'Copy all emails'}
                </button>
              )}
            </div>

            {waitlist.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="font-jost text-sm" style={{ color: 'var(--text3)' }}>No signups yet.</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--line)' }}>
                    {['Email', 'Source', 'Date'].map(h => (
                      <th key={h} className="px-5 py-3 text-left font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text3)' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {waitlist.map((row, i) => (
                    <tr key={row.id ?? i} style={{ borderBottom: i < waitlist.length - 1 ? '1px solid var(--line)' : 'none' }}>
                      <td className="px-5 py-3 font-jost text-sm" style={{ color: 'var(--text)' }}>{row.email}</td>
                      <td className="px-5 py-3 font-jost text-xs" style={{ color: 'var(--text3)' }}>{row.source ?? '—'}</td>
                      <td className="px-5 py-3 font-jost text-xs" style={{ color: 'var(--text3)' }}>
                        {row.created_date ? format(new Date(row.created_date), 'MMM d, yyyy') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Users by Activity Panel */}
          <div className="mb-8" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--line)' }}>
              <span className="font-cinzel text-sm tracking-widest uppercase" style={{ color: 'var(--text)' }}>
                Users by Activity
              </span>
            </div>

            {userActivity.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="font-jost text-sm" style={{ color: 'var(--text3)' }}>No users yet.</p>
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--line)' }}>
                    {['Email', 'Readings', 'Last active'].map(h => (
                      <th key={h} className="px-5 py-3 text-left font-jost text-xs tracking-widest uppercase" style={{ color: 'var(--text3)' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {userActivity.map((u, i) => (
                    <tr key={u.email} style={{ borderBottom: i < userActivity.length - 1 ? '1px solid var(--line)' : 'none' }}>
                      <td className="px-5 py-3 font-jost text-sm" style={{ color: 'var(--text)' }}>{u.email}</td>
                      <td className="px-5 py-3 font-jost text-sm" style={{ color: '#E4A83C' }}>{u.readingCount}</td>
                      <td className="px-5 py-3 font-jost text-xs" style={{ color: 'var(--text3)' }}>
                        {u.lastDate ? format(parseISO(u.lastDate), 'MMM d, yyyy') : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {/* Footer note */}
      <p className="font-jost text-xs text-center" style={{ color: 'var(--text3)' }}>
        Only visible to admins
      </p>
    </div>
  );
}