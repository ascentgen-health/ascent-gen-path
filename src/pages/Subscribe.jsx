import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const PLANS = [
  {
    id: 'monthly',
    label: 'Monthly',
    price: '$9.99',
    period: '/month',
    subtext: 'Billed monthly',
    badge: null,
  },
  {
    id: 'annual',
    label: 'Annual',
    price: '$69.99',
    period: '/year',
    subtext: 'Save 42% vs monthly',
    badge: 'Best value',
  },
];

export default function Subscribe() {
  const [selectedPlan, setSelectedPlan] = useState('annual');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
    }).catch(() => {
      // Not authenticated - that's fine, subscribe page is public
    });
  }, []);

  const handleSubscribe = async () => {
    if (window.self !== window.top) {
      alert('Checkout only works from the published app, not in preview.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await base44.functions.invoke('createCheckout', {
        plan: selectedPlan,
        success_url: `${window.location.origin}/`,
        cancel_url: `${window.location.origin}/subscribe`,
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        setError('Could not start checkout. Please try again.');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      const response = await base44.functions.invoke('deleteUserAccount', {});
      if (response.data?.success) {
        await base44.auth.logout('/');
      } else {
        setDeleteError(response.data?.error || 'Failed to delete account.');
        setIsDeleting(false);
      }
    } catch (err) {
      setDeleteError(err.message || 'An error occurred.');
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-5 py-16"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 mb-12">
        <div>
          <div className="font-cinzel text-base tracking-widest uppercase" style={{ color: 'var(--text)' }}>
            Ascent<span style={{ color: '#E4A83C' }}>gen</span>
          </div>
          <div className="font-cormorant italic text-sm" style={{ color: 'var(--text3)' }}>
            Heat. Rhythm. Ascent.
          </div>
        </div>
      </div>

      <div className="w-full max-w-md">
        {/* Heading — different for new vs returning users */}
        <h1 className="font-cinzel text-2xl tracking-widest uppercase text-center mb-2" style={{ color: 'var(--text)' }}>
          {user?.onboarding_completed ? 'Continue your ascent' : 'Begin your ascent'}
        </h1>
        <p className="font-jost text-sm text-center mb-8" style={{ color: 'var(--text2)' }}>
          {user?.onboarding_completed
            ? 'Your subscription has ended. Choose a plan to restore access.'
            : 'Everything you need to track your metabolic recovery.'}
        </p>

        {/* Trial callout */}
        <div
          className="flex items-start gap-3 px-4 py-3 mb-6"
          style={{ backgroundColor: 'rgba(200,132,26,0.08)', border: '1px solid rgba(200,132,26,0.25)' }}
        >
          <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: '#E4A83C' }} />
          <p className="font-jost text-xs leading-relaxed" style={{ color: 'var(--text2)' }}>
            7-day free trial included. Credit card collected upfront — you won't be charged until the trial ends. Cancel any time.
          </p>
        </div>

        {/* Plan selector */}
        <div className="space-y-2 mb-6">
          {PLANS.map((plan) => {
            const active = selectedPlan === plan.id;
            return (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className="w-full flex items-center justify-between px-5 py-4 text-left transition-all"
                style={{
                  backgroundColor: active ? 'rgba(200,132,26,0.1)' : 'var(--panel)',
                  border: active ? '1px solid rgba(200,132,26,0.5)' : '1px solid var(--line)',
                  minHeight: 64,
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      border: active ? '2px solid #E4A83C' : '2px solid rgba(237,228,206,0.2)',
                      backgroundColor: active ? '#E4A83C' : 'transparent',
                    }}
                  >
                    {active && <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--bg)' }} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-cinzel text-sm tracking-widest uppercase" style={{ color: 'var(--text)' }}>
                        {plan.label}
                      </span>
                      {plan.badge && (
                        <span
                          className="font-jost text-xs px-2 py-0.5"
                          style={{ backgroundColor: 'rgba(122,174,122,0.15)', color: '#7AAE7A', border: '1px solid rgba(122,174,122,0.3)' }}
                        >
                          {plan.badge}
                        </span>
                      )}
                    </div>
                    <div className="font-jost text-xs mt-0.5" style={{ color: 'var(--text3)' }}>
                      {plan.subtext}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="font-cinzel text-lg" style={{ color: active ? '#E4A83C' : 'var(--text)' }}>
                    {plan.price}
                  </span>
                  <span className="font-jost text-xs" style={{ color: 'var(--text3)' }}>
                    {plan.period}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* CTA */}
        <button
          onClick={handleSubscribe}
          disabled={loading}
          className="w-full py-4 font-jost text-sm tracking-widest uppercase transition-all"
          style={{
            backgroundColor: loading ? 'rgba(200,132,26,0.1)' : 'rgba(200,132,26,0.18)',
            color: '#E4A83C',
            border: '1px solid rgba(200,132,26,0.4)',
            minHeight: 52,
          }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.28)'; }}
          onMouseLeave={e => { if (!loading) e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.18)'; }}
        >
          {loading ? 'Redirecting to checkout…' : 'Start 7-day free trial →'}
        </button>

        {error && (
          <p className="font-jost text-xs text-center mt-3" style={{ color: '#E07070' }}>{error}</p>
        )}

        <p className="font-jost text-xs text-center mt-3" style={{ color: 'var(--text3)' }}>
          By subscribing you agree to our{' '}
          <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text3)', textDecoration: 'underline' }}>Terms of Service</a>
          {' '}and{' '}
          <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text3)', textDecoration: 'underline' }}>Privacy Policy</a>.
        </p>

        <p className="font-jost text-xs text-center mt-4" style={{ color: 'var(--text3)' }}>
          Secure checkout powered by Stripe. Cancel any time by contacting info@ascentgen.health
        </p>

        {/* Delete account — for any authenticated user */}
        {user && (
          <div className="mt-10 text-center">
            <button
              onClick={() => { setShowDeleteConfirm(true); setDeleteConfirmText(''); setDeleteError(''); }}
              className="font-jost text-xs"
              style={{ color: 'rgba(224,112,112,0.5)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              Want to leave? Delete your account and all your data.
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(8,9,16,0.88)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && setShowDeleteConfirm(false)}
        >
          <div className="w-full max-w-sm" style={{ backgroundColor: 'var(--panel2)', border: '1px solid rgba(224,112,112,0.4)' }}>
            <div className="px-5 py-5 space-y-4">
              <h3 className="font-cinzel text-sm tracking-widest uppercase" style={{ color: '#E07070' }}>
                Delete Account
              </h3>
              <p className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                This will permanently delete your account and all your data. This cannot be undone.
              </p>

              {deleteError && (
                <p className="font-jost text-xs" style={{ color: '#E07070' }}>{deleteError}</p>
              )}

              <div>
                <p className="font-jost text-xs mb-2" style={{ color: 'var(--text2)' }}>
                  Type <span style={{ color: 'var(--text)' }}>DELETE</span> to confirm:
                </p>
                <input
                  type="text"
                  placeholder="DELETE"
                  value={deleteConfirmText}
                  onChange={e => setDeleteConfirmText(e.target.value)}
                  className="w-full px-3 py-2 font-jost text-sm outline-none"
                  style={{
                    backgroundColor: 'rgba(237,228,206,0.04)',
                    border: '1px solid var(--line)',
                    color: 'var(--text)',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(224,112,112,0.4)'}
                  onBlur={e => e.target.style.borderColor = 'var(--line)'}
                />
              </div>
            </div>

            <div className="flex gap-3 px-5 pb-5">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex-1 py-2 font-jost text-sm tracking-widest uppercase"
                style={{ border: '1px solid var(--line)', color: 'var(--text3)', minHeight: 44 }}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                className="flex-1 py-2 font-jost text-sm tracking-widest uppercase"
                style={{
                  backgroundColor: deleteConfirmText === 'DELETE' && !isDeleting ? 'rgba(224,112,112,0.25)' : 'rgba(224,112,112,0.1)',
                  color: '#E07070',
                  border: '1px solid rgba(224,112,112,0.3)',
                  cursor: deleteConfirmText === 'DELETE' && !isDeleting ? 'pointer' : 'not-allowed',
                  opacity: deleteConfirmText === 'DELETE' && !isDeleting ? 1 : 0.6,
                  minHeight: 44,
                }}
              >
                {isDeleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}