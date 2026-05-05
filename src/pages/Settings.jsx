import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Bell, Moon, Sun, LogOut, Check, AlertTriangle, X, ExternalLink } from 'lucide-react';

const SettingToggle = ({ label, enabled, onChange }) => (
  <div className="flex items-center justify-between py-4 px-5" style={{ borderBottom: '1px solid var(--line)' }}>
    <span className="font-jost text-sm" style={{ color: 'var(--text)' }}>{label}</span>
    <button
      onClick={() => onChange(!enabled)}
      className="relative w-12 h-6 rounded-full transition-all"
      style={{ backgroundColor: enabled ? '#7AAE7A' : 'rgba(237,228,206,0.1)' }}
    >
      <div
        className="absolute top-1 w-4 h-4 rounded-full bg-white transition-all"
        style={{ left: enabled ? '1.75rem' : '0.25rem' }}
      />
    </button>
  </div>
);

export default function Settings() {
  const [theme, setTheme] = useState('dark');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [firstName, setFirstName] = useState('');
  const [nameSaved, setNameSaved] = useState(false);
  const [nameSaving, setNameSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [resetConfirmText, setResetConfirmText] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [resetError, setResetError] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelDone, setCancelDone] = useState(false);
  const [cancelError, setCancelError] = useState('');

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  useEffect(() => {
    if (user) {
      if (user.notifications_enabled !== undefined) {
        setNotificationsEnabled(user.notifications_enabled);
      }
      if (user.first_name) setFirstName(user.first_name);
    }
  }, [user]);

  const handleCancelSubscription = async () => {
    setIsCancelling(true);
    setCancelError('');
    try {
      const res = await base44.functions.invoke('cancelSubscription', {});
      if (res.data?.success) {
        setCancelDone(true);
      } else {
        setCancelError(res.data?.error || 'Something went wrong. Please try again.');
      }
    } catch (err) {
      setCancelError(err.message || 'Something went wrong. Please try again.');
    }
    setIsCancelling(false);
  };

  const handleSaveName = async () => {
    setNameSaving(true);
    await base44.auth.updateMe({ first_name: firstName });
    setNameSaving(false);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2500);
  };

  useEffect(() => {
    const saved = localStorage.getItem('ascentgen_theme');
    const initial = saved || 'dark';
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('ascentgen_theme', newTheme);
  };

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
      const response = await base44.functions.invoke('deleteUserAccount', {});
      if (response.data.success) {
        // Log out after successful deletion
        await base44.auth.logout('/');
      } else {
        setDeleteError(response.data.error || 'Failed to delete account');
        setIsDeleting(false);
      }
    } catch (error) {
      setDeleteError(error.message || 'An error occurred while deleting your account');
      setIsDeleting(false);
    }
  };

  const handleResetData = async () => {
    if (resetConfirmText !== 'RESET') return;

    setIsResetting(true);
    setResetError(null);

    try {
      const response = await base44.functions.invoke('resetUserData', {});
      if (response.data.success) {
        setShowResetConfirm(false);
        setResetConfirmText('');
        // Redirect to dashboard after successful reset
        window.location.href = '/';
      } else {
        setResetError(response.data.error || 'Failed to reset data');
        setIsResetting(false);
      }
    } catch (error) {
      setResetError(error.message || 'An error occurred while resetting your data');
      setIsResetting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      <div className="mb-10 flex items-center gap-4">
        <div className="w-px h-10 shrink-0" style={{ background: 'linear-gradient(to bottom, transparent, #C8841A, transparent)' }} />
        <div>
          <h1 className="font-cinzel text-xl tracking-widest uppercase" style={{ color: 'var(--text)' }}>Settings</h1>
          <p className="font-cormorant italic text-lg leading-snug" style={{ color: 'var(--text2)' }}>
            Account & preferences
          </p>
        </div>
      </div>

      <div className="space-y-1">
        {/* Account Section */}
        <div className="p-5" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
          <h2 className="font-jost text-xs tracking-widest uppercase mb-4" style={{ color: '#E4A83C' }}>Account</h2>
          <div className="space-y-3">
            <div>
              <div className="font-jost text-xs mb-1" style={{ color: 'var(--text3)' }}>Email</div>
              <div className="font-jost text-sm" style={{ color: 'var(--text)' }}>{user?.email || '--'}</div>
              <p className="font-jost text-xs mt-1" style={{ color: 'var(--text3)' }}>
                To change your email or password, use the password reset flow on the login page.
              </p>
            </div>
            <div>
              <div className="font-jost text-xs mb-1.5" style={{ color: 'var(--text3)' }}>Display Name</div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={firstName}
                  onChange={e => { setFirstName(e.target.value); setNameSaved(false); }}
                  placeholder="Your first name"
                  className="font-jost text-sm px-3 py-1.5 outline-none flex-1"
                  style={{ backgroundColor: 'rgba(237,228,206,0.04)', border: '1px solid var(--line)', color: 'var(--text)' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
                  onBlur={e => e.target.style.borderColor = 'var(--line)'}
                />
                <button
                  onClick={handleSaveName}
                  disabled={nameSaving}
                  className="font-jost text-xs tracking-widest uppercase px-3 py-1.5 transition-all shrink-0"
                  style={{ backgroundColor: 'rgba(200,132,26,0.15)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.3)', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.15)'}
                >
                  {nameSaving ? '…' : 'Save'}
                </button>
              </div>
              {nameSaved && (
                <div className="flex items-center gap-1 mt-1.5" style={{ color: '#7AAE7A' }}>
                  <Check size={11} />
                  <span className="font-jost text-xs">Saved</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
          <div className="p-5" style={{ borderBottom: '1px solid var(--line)' }}>
            <h2 className="font-jost text-xs tracking-widest uppercase" style={{ color: '#E4A83C' }}>Display</h2>
          </div>
          <div className="space-y-3 py-4">
            <div className="flex items-center gap-3 px-5">
              <div className="flex gap-2 w-full">
                <button
                  onClick={() => handleThemeChange('dark')}
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded transition-all"
                  style={{
                    backgroundColor: theme === 'dark' ? 'rgba(200,132,26,0.2)' : 'rgba(237,228,206,0.05)',
                    color: theme === 'dark' ? '#E4A83C' : 'var(--text3)',
                    border: '1px solid ' + (theme === 'dark' ? 'rgba(200,132,26,0.3)' : 'var(--line)'),
                  }}
                >
                  <Moon size={14} />
                  <span className="font-jost text-xs tracking-wider uppercase">Dark</span>
                </button>
                <button
                  onClick={() => handleThemeChange('light')}
                  className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded transition-all"
                  style={{
                    backgroundColor: theme === 'light' ? 'rgba(200,132,26,0.2)' : 'rgba(237,228,206,0.05)',
                    color: theme === 'light' ? '#E4A83C' : 'var(--text3)',
                    border: '1px solid ' + (theme === 'light' ? 'rgba(200,132,26,0.3)' : 'var(--line)'),
                  }}
                >
                  <Sun size={14} />
                  <span className="font-jost text-xs tracking-wider uppercase">Light</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
          <div className="p-5" style={{ borderBottom: '1px solid var(--line)' }}>
            <div className="flex items-center gap-2">
              <Bell size={14} style={{ color: '#E4A83C' }} />
              <h2 className="font-jost text-xs tracking-widest uppercase" style={{ color: '#E4A83C' }}>Notifications</h2>
            </div>
          </div>
          <SettingToggle
            label="Daily reminder email"
            enabled={notificationsEnabled}
            onChange={async (val) => {
              setNotificationsEnabled(val);
              await base44.auth.updateMe({ notifications_enabled: val });
            }}
          />
          <div className="px-5 pb-4">
            <p className="font-jost text-xs leading-relaxed" style={{ color: 'var(--text3)' }}>
              Sends a once-daily reminder to log your readings. Reminder time controls and streak-at-risk alerts coming soon.
            </p>
          </div>
        </div>

        {/* Subscription */}
        <div className="pt-6 mt-6" style={{ borderTop: '1px solid var(--line)' }}>
          <h2 className="font-cinzel text-xs tracking-widest uppercase mb-4" style={{ color: '#E4A83C' }}>Subscription</h2>
          {user?.subscription_status === 'active' || user?.subscription_status === 'trial' ? (
            <div className="p-5 space-y-4" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="font-jost text-xs mb-1" style={{ color: 'var(--text3)' }}>Status</div>
                  <div className="font-jost text-sm capitalize" style={{ color: user.subscription_status === 'active' ? '#7AAE7A' : '#E4A83C' }}>
                    {user.subscription_status}
                  </div>
                </div>
                {user?.subscription_plan && (
                  <div>
                    <div className="font-jost text-xs mb-1" style={{ color: 'var(--text3)' }}>Plan</div>
                    <div className="font-jost text-sm capitalize" style={{ color: 'var(--text)' }}>{user.subscription_plan}</div>
                  </div>
                )}
                {user?.trial_end_date && (
                  <div>
                    <div className="font-jost text-xs mb-1" style={{ color: 'var(--text3)' }}>Trial ends</div>
                    <div className="font-jost text-sm" style={{ color: 'var(--text)' }}>
                      {new Date(user.trial_end_date + 'T00:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                )}
              </div>
              {cancelDone ? (
                <div className="px-4 py-3" style={{ backgroundColor: 'rgba(122,174,122,0.08)', border: '1px solid rgba(122,174,122,0.25)' }}>
                  <p className="font-jost text-sm" style={{ color: '#7AAE7A' }}>
                    Subscription cancelled. You retain access until the end of your billing period.
                  </p>
                </div>
              ) : (
                <div>
                  {cancelError && (
                    <p className="font-jost text-xs mb-2" style={{ color: '#E07070' }}>{cancelError}</p>
                  )}
                  <button
                    onClick={handleCancelSubscription}
                    disabled={isCancelling}
                    className="font-jost text-xs tracking-widest uppercase px-4 py-2.5 transition-all"
                    style={{
                      backgroundColor: 'transparent',
                      color: 'var(--text3)',
                      border: '1px solid var(--line)',
                      cursor: isCancelling ? 'not-allowed' : 'pointer',
                      opacity: isCancelling ? 0.6 : 1,
                      minHeight: 44,
                    }}
                    onMouseEnter={e => { if (!isCancelling) e.currentTarget.style.borderColor = 'rgba(224,112,112,0.4)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--line)'; }}
                  >
                    {isCancelling ? 'Cancelling…' : 'Cancel subscription'}
                  </button>
                  <p className="font-jost text-xs mt-2" style={{ color: 'var(--text3)' }}>
                    You'll keep access until the end of your billing period.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-5" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
              <p className="font-jost text-sm mb-3" style={{ color: 'var(--text2)' }}>No active subscription.</p>
              <a
                href="/subscribe"
                className="font-jost text-xs tracking-widest uppercase px-4 py-2.5 inline-block transition-all"
                style={{ backgroundColor: 'rgba(200,132,26,0.15)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.3)' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.25)'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.15)'}
              >
                Subscribe
              </a>
            </div>
          )}
        </div>

        {/* Legal */}
        <div className="pt-6 mt-6" style={{ borderTop: '1px solid var(--line)' }}>
          <h2 className="font-cinzel text-xs tracking-widest uppercase mb-4" style={{ color: '#E4A83C' }}>Legal</h2>
          <div className="flex flex-col gap-2">
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="font-jost text-sm transition-all"
              style={{ color: 'var(--text2)' }}
              onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
            >
              Privacy Policy <ExternalLink size={11} className="inline ml-1 opacity-50" />
            </a>
            <a
              href="/terms"
              target="_blank"
              rel="noopener noreferrer"
              className="font-jost text-sm transition-all"
              style={{ color: 'var(--text2)' }}
              onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
              onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
            >
              Terms of Service <ExternalLink size={11} className="inline ml-1 opacity-50" />
            </a>
          </div>
        </div>

        {/* Logout */}
        <div className="pt-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded transition-all"
            style={{
              backgroundColor: 'rgba(224,112,112,0.1)',
              color: '#E07070',
              border: '1px solid rgba(224,112,112,0.3)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'rgba(224,112,112,0.2)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'rgba(224,112,112,0.1)';
            }}
          >
            <LogOut size={16} />
            <span className="font-jost text-sm tracking-widest uppercase">Logout</span>
          </button>
        </div>

        {/* Reset Data */}
        <div className="pt-6 mt-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={14} style={{ color: '#E4A83C' }} />
            <h2 className="font-jost text-xs tracking-widest uppercase" style={{ color: '#E4A83C' }}>Reset Data</h2>
          </div>
          <button
            onClick={() => { setShowResetConfirm(true); setResetConfirmText(''); setResetError(null); }}
            className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded transition-all"
            style={{
              backgroundColor: 'rgba(228,168,60,0.12)',
              color: '#E4A83C',
              border: '1px solid rgba(228,168,60,0.3)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'rgba(228,168,60,0.2)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'rgba(228,168,60,0.12)';
            }}
          >
            <span className="font-jost text-sm tracking-widest uppercase">Reset my data</span>
          </button>
        </div>

        {/* Danger Zone */}
        <div className="pt-6 mt-6" style={{ borderTop: '1px solid var(--line)' }}>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={14} style={{ color: '#E07070' }} />
            <h2 className="font-jost text-xs tracking-widest uppercase" style={{ color: '#E07070' }}>Danger Zone</h2>
          </div>
          <button
            onClick={() => { setShowDeleteConfirm(true); setDeleteConfirmText(''); setDeleteError(null); }}
            className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded transition-all"
            style={{
              backgroundColor: 'rgba(224,112,112,0.15)',
              color: '#E07070',
              border: '1px solid rgba(224,112,112,0.4)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.backgroundColor = 'rgba(224,112,112,0.25)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.backgroundColor = 'rgba(224,112,112,0.15)';
            }}
          >
            <span className="font-jost text-sm tracking-widest uppercase">Delete my account</span>
          </button>
        </div>
      </div>

      {/* Reset Data Confirmation Modal */}
      {showResetConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(8,9,16,0.88)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && setShowResetConfirm(false)}
        >
          <div className="w-full max-w-sm" style={{ backgroundColor: 'var(--panel2)', border: '1px solid rgba(228,168,60,0.4)' }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--line)' }}>
              <span className="font-cinzel text-sm tracking-widest uppercase" style={{ color: '#E4A83C' }}>
                Reset Data
              </span>
              <button onClick={() => setShowResetConfirm(false)} style={{ color: 'var(--text3)' }}>
                <X size={15} />
              </button>
            </div>

            <div className="px-5 py-5 space-y-4">
              <div className="flex gap-3 items-start">
                <AlertTriangle size={18} style={{ color: '#E4A83C', flexShrink: 0, marginTop: '2px' }} />
                <div className="space-y-2">
                  <p className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                    This will delete all of your logged readings and notes in Ascentgen. Your account and login will stay active.
                  </p>
                  <p className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
                    This cannot be undone.
                  </p>
                </div>
              </div>

              {resetError && (
                <div className="px-3 py-2 rounded" style={{ backgroundColor: 'rgba(228,168,60,0.1)', border: '1px solid rgba(228,168,60,0.3)' }}>
                  <p className="font-jost text-xs" style={{ color: '#E4A83C' }}>{resetError}</p>
                </div>
              )}

              <div>
                <p className="font-jost text-xs mb-2" style={{ color: 'var(--text2)' }}>
                  Type <span style={{ color: 'var(--text)' }}>RESET</span> (all caps) to confirm:
                </p>
                <input
                  type="text"
                  placeholder="RESET"
                  value={resetConfirmText}
                  onChange={e => setResetConfirmText(e.target.value)}
                  className="w-full px-3 py-2 font-jost text-sm outline-none"
                  style={{
                    backgroundColor: 'rgba(237,228,206,0.04)',
                    border: '1px solid var(--line)',
                    color: 'var(--text)',
                  }}
                  onFocus={e => e.target.style.borderColor = 'rgba(228,168,60,0.4)'}
                  onBlur={e => e.target.style.borderColor = 'var(--line)'}
                />
              </div>
            </div>

            <div className="flex gap-3 px-5 pb-5">
              <button
                onClick={() => setShowResetConfirm(false)}
                disabled={isResetting}
                className="flex-1 py-2 font-jost text-sm tracking-widest uppercase"
                style={{ border: '1px solid var(--line)', color: 'var(--text3)' }}
              >
                Cancel
              </button>
              <button
                onClick={handleResetData}
                disabled={resetConfirmText !== 'RESET' || isResetting}
                className="flex-1 py-2 font-jost text-sm tracking-widest uppercase"
                style={{
                  backgroundColor: resetConfirmText === 'RESET' && !isResetting ? 'rgba(228,168,60,0.25)' : 'rgba(228,168,60,0.1)',
                  color: '#E4A83C',
                  border: '1px solid rgba(228,168,60,0.3)',
                  cursor: resetConfirmText === 'RESET' && !isResetting ? 'pointer' : 'not-allowed',
                  opacity: resetConfirmText === 'RESET' && !isResetting ? 1 : 0.6,
                }}
              >
                {isResetting ? 'Resetting…' : 'Confirm Reset'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          style={{ backgroundColor: 'rgba(8,9,16,0.88)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && setShowDeleteConfirm(false)}
        >
          <div className="w-full max-w-sm" style={{ backgroundColor: 'var(--panel2)', border: '1px solid rgba(224,112,112,0.4)' }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--line)' }}>
              <span className="font-cinzel text-sm tracking-widest uppercase" style={{ color: '#E07070' }}>
                Delete Account
              </span>
              <button onClick={() => setShowDeleteConfirm(false)} style={{ color: 'var(--text3)' }}>
                <X size={15} />
              </button>
            </div>

            <div className="px-5 py-5 space-y-4">
              <div className="flex gap-3 items-start">
                <AlertTriangle size={18} style={{ color: '#E07070', flexShrink: 0, marginTop: '2px' }} />
                <div className="space-y-2">
                  <p className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                    This will permanently delete your Ascentgen account and all your logged readings.
                  </p>
                  <p className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              {deleteError && (
                <div className="px-3 py-2 rounded" style={{ backgroundColor: 'rgba(224,112,112,0.1)', border: '1px solid rgba(224,112,112,0.3)' }}>
                  <p className="font-jost text-xs" style={{ color: '#E07070' }}>{deleteError}</p>
                </div>
              )}

              <div>
                <p className="font-jost text-xs mb-2" style={{ color: 'var(--text2)' }}>
                  Type <span style={{ color: 'var(--text)' }}>DELETE</span> (all caps) to confirm:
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
                style={{ border: '1px solid var(--line)', color: 'var(--text3)' }}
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
                }}
              >
                {isDeleting ? 'Deleting…' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}