import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import Logo from '@/components/Logo';

const SYMPTOMS = [
  'Low energy / chronic fatigue',
  'Hair loss',
  'Inflammation or skin issues',
  'Always cold, hands, feet, body',
  'Wired but exhausted, anxiety, poor sleep',
  'Weight that won\'t shift',
  'Labs are normal but I feel terrible',
  'Nebulous autoimmune diagnosis with no clear answer',
  'I\'m already doing a pro-metabolic protocol',
];

const FAMILIARITY_OPTIONS = [
  "I'm new to all of this",
  "I've read about Ray Peat or pro-metabolic eating",
  "I'm actively following a bioenergetic protocol",
];

const SEX_OPTIONS = ['Male', 'Female', 'Prefer not to say'];

const TOTAL_STEPS = 9;

function ProgressBar({ step }) {
  return (
    <div className="flex gap-1 w-full mb-8">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className="h-px flex-1 transition-all"
          style={{ backgroundColor: i < step ? '#C8841A' : 'rgba(237,228,206,0.08)' }}
        />
      ))}
    </div>
  );
}

function NavButtons({ step, onBack, onNext, nextDisabled, nextLabel, loading }) {
  const showBack = step > 1 && step < 9;
  return (
    <div className="flex gap-3 mt-8">
      {showBack && (
        <button
          onClick={onBack}
          className="px-6 py-3 font-jost text-sm tracking-widest uppercase transition-all"
          style={{ border: '1px solid var(--line)', color: 'var(--text3)', minHeight: 44 }}
        >
          Back
        </button>
      )}
      {step < 9 && (
        <button
          onClick={onNext}
          disabled={nextDisabled || loading}
          className="flex-1 py-3 font-jost text-sm tracking-widest uppercase transition-all"
          style={{
            backgroundColor: (nextDisabled || loading) ? 'rgba(200,132,26,0.07)' : 'rgba(200,132,26,0.18)',
            color: (nextDisabled || loading) ? 'rgba(200,132,26,0.4)' : '#E4A83C',
            border: '1px solid rgba(200,132,26,0.35)',
            cursor: (nextDisabled || loading) ? 'not-allowed' : 'pointer',
            minHeight: 44,
          }}
          onMouseEnter={e => { if (!nextDisabled && !loading) e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.28)'; }}
          onMouseLeave={e => { if (!nextDisabled && !loading) e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.18)'; }}
        >
          {loading ? 'Saving...' : nextLabel || 'Next'}
        </button>
      )}
    </div>
  );
}

// Step 1: Name
function StepName({ name, setName, onNext }) {
  const canAdvance = name.trim().length > 0;
  return (
    <div>
      <h2 className="font-cinzel text-3xl tracking-widest uppercase mb-3" style={{ color: 'var(--text)' }}>
        Welcome.
      </h2>
      <p className="font-cormorant italic text-xl mb-8" style={{ color: 'var(--text2)' }}>
        First, what should we call you?
      </p>
      <input
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && canAdvance && onNext()}
        placeholder="Your first name"
        autoFocus
        className="w-full px-4 py-3 font-jost text-sm outline-none"
        style={{
          backgroundColor: 'rgba(237,228,206,0.04)',
          border: '1px solid var(--line)',
          color: 'var(--text)',
        }}
        onFocus={e => e.target.style.borderColor = 'rgba(200,132,26,0.4)'}
        onBlur={e => e.target.style.borderColor = 'var(--line)'}
      />
    </div>
  );
}

// Step 2: Biological sex
function StepSex({ value, setValue }) {
  return (
    <div>
      <h2 className="font-cinzel text-3xl tracking-widest uppercase mb-3" style={{ color: 'var(--text)' }}>
        About you.
      </h2>
      <p className="font-cormorant italic text-xl mb-8" style={{ color: 'var(--text2)' }}>
        This helps calibrate your readings accurately.
      </p>
      <div className="space-y-2 mb-4">
        {SEX_OPTIONS.map(opt => (
          <button
            key={opt}
            onClick={() => setValue(opt)}
            className="w-full text-left px-5 py-4 font-jost text-sm transition-all"
            style={{
              backgroundColor: value === opt ? 'rgba(200,132,26,0.12)' : 'var(--panel)',
              border: value === opt ? '1px solid rgba(200,132,26,0.5)' : '1px solid var(--line)',
              color: value === opt ? '#E4A83C' : 'var(--text2)',
              minHeight: 44,
            }}
          >
            {opt}
          </button>
        ))}
      </div>
      <p className="font-jost text-xs leading-relaxed" style={{ color: 'var(--text3)' }}>
        For female users, an optional cycle phase indicator will appear in your daily log to improve GQ accuracy.
      </p>
    </div>
  );
}

// Step 3: Symptoms
function StepSymptoms({ selected, setSelected }) {
  const toggle = (s) => {
    setSelected(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    );
  };
  return (
    <div>
      <h2 className="font-cinzel text-3xl tracking-widest uppercase mb-3" style={{ color: 'var(--text)' }}>
        What brought you here?
      </h2>
      <p className="font-cormorant italic text-xl mb-6" style={{ color: 'var(--text2)' }}>
        Select everything that applies.
      </p>
      <div className="space-y-2">
        {SYMPTOMS.map(s => {
          const active = selected.includes(s);
          return (
            <button
              key={s}
              onClick={() => toggle(s)}
              className="w-full text-left px-4 py-3 font-jost text-sm transition-all flex items-start gap-3"
              style={{
                backgroundColor: active ? 'rgba(200,132,26,0.1)' : 'transparent',
                border: active ? '1px solid rgba(200,132,26,0.4)' : '1px solid var(--line)',
                color: active ? 'var(--text)' : 'var(--text2)',
                minHeight: 44,
              }}
            >
              <span
                className="w-4 h-4 shrink-0 mt-0.5 flex items-center justify-center"
                style={{
                  border: active ? '1px solid #E4A83C' : '1px solid rgba(237,228,206,0.2)',
                  backgroundColor: active ? '#E4A83C' : 'transparent',
                }}
              >
                {active && (
                  <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                    <path d="M1 3L3 5L7 1" stroke="#080910" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Step 4: Familiarity
function StepFamiliarity({ value, setValue }) {
  return (
    <div>
      <h2 className="font-cinzel text-3xl tracking-widest uppercase mb-3" style={{ color: 'var(--text)' }}>
        Have you heard of this before?
      </h2>
      <p className="font-cormorant italic text-xl mb-8" style={{ color: 'var(--text2)' }}>
        No right answer.
      </p>
      <div className="space-y-2">
        {FAMILIARITY_OPTIONS.map(opt => (
          <button
            key={opt}
            onClick={() => setValue(opt)}
            className="w-full text-left px-5 py-4 font-jost text-sm transition-all"
            style={{
              backgroundColor: value === opt ? 'rgba(200,132,26,0.12)' : 'var(--panel)',
              border: value === opt ? '1px solid rgba(200,132,26,0.5)' : '1px solid var(--line)',
              color: value === opt ? '#E4A83C' : 'var(--text2)',
              minHeight: 44,
            }}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

// Step 8 — Consent
function StepConsent({ agreedTerms, setAgreedTerms, agreedMedical, setAgreedMedical }) {
  return (
    <div>
      <h2 className="font-cinzel text-3xl tracking-widest uppercase mb-3" style={{ color: 'var(--text)' }}>
        Before you begin.
      </h2>
      <p className="font-jost text-sm leading-relaxed mb-8" style={{ color: 'var(--text2)' }}>
        By creating an account and subscribing you agree to our Terms of Service and Privacy Policy. Ascentgen is an educational self-tracking tool. It is not a medical device and does not provide medical advice or diagnosis.
      </p>
      <div className="space-y-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <button
            type="button"
            onClick={() => setAgreedTerms(!agreedTerms)}
            className="w-5 h-5 shrink-0 mt-0.5 flex items-center justify-center transition-all"
            style={{
              border: agreedTerms ? '1px solid #E4A83C' : '1px solid rgba(237,228,206,0.2)',
              backgroundColor: agreedTerms ? '#E4A83C' : 'transparent',
              minWidth: 20,
              minHeight: 20,
            }}
          >
            {agreedTerms && (
              <svg width="10" height="7" viewBox="0 0 10 7" fill="none">
                <path d="M1 3.5L3.5 6L9 1" stroke="#080910" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <span className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
            I have read and agree to the{' '}
            <a href="/terms" target="_blank" rel="noopener noreferrer" style={{ color: '#E4A83C', textDecoration: 'underline' }}>Terms of Service</a>
            {' '}and{' '}
            <a href="/privacy" target="_blank" rel="noopener noreferrer" style={{ color: '#E4A83C', textDecoration: 'underline' }}>Privacy Policy</a>
          </span>
        </label>

        <label className="flex items-start gap-3 cursor-pointer">
          <button
            type="button"
            onClick={() => setAgreedMedical(!agreedMedical)}
            className="w-5 h-5 shrink-0 mt-0.5 flex items-center justify-center transition-all"
            style={{
              border: agreedMedical ? '1px solid #E4A83C' : '1px solid rgba(237,228,206,0.2)',
              backgroundColor: agreedMedical ? '#E4A83C' : 'transparent',
              minWidth: 20,
              minHeight: 20,
            }}
          >
            {agreedMedical && (
              <svg width="10" height="7" viewBox="0 0 10 7" fill="none">
                <path d="M1 3.5L3.5 6L9 1" stroke="#080910" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          <span className="font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
            I understand that Ascentgen is not a medical device and does not provide medical advice
          </span>
        </label>
      </div>
    </div>
  );
}

// Steps 5, 6, 7 — education steps
function StepEducation({ heading, subheading, body, cue }) {
  return (
    <div>
      <h2 className="font-cinzel text-4xl tracking-widest uppercase mb-3" style={{ color: 'var(--text)' }}>
        {heading}
      </h2>
      <p className="font-cormorant italic text-xl mb-6" style={{ color: 'var(--text2)' }}>
        {subheading}
      </p>
      <p className="font-jost text-sm leading-relaxed mb-6" style={{ color: 'var(--text2)' }}>
        {body}
      </p>
      <p className="font-cormorant italic text-base" style={{ color: 'var(--text3)' }}>
        {cue}
      </p>
    </div>
  );
}

// Step 8 — Paywall
function StepPaywall({ onComplete }) {
  const [selectedPlan, setSelectedPlan] = useState('annual');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (window.self !== window.top) {
      alert('Checkout only works from the published app, not in preview.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await base44.functions.invoke('createCheckout', {
        plan: selectedPlan,
        success_url: `${window.location.origin}/?checkout=success`,
        cancel_url: `${window.location.origin}/`,
      });
      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        setError('Could not start checkout. Please try again.');
        setLoading(false);
      }
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  const FEATURES = [
    'Generative Quotient (GQ), your daily metabolic score',
    'Generative Signal Panel, plain-language interpretation of your readings',
    'Temperature and pulse trend charts',
    'GQ correlated with sleep, stress, and weight',
    'Pattern tags: Cold & Slow, Hot but Wired, Warm & Steady',
    'Unlimited reading history and CSV export',
  ];

  return (
    <div className="flex flex-col items-center w-full">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8">
        <div>
          <div className="font-cinzel text-base tracking-widest uppercase" style={{ color: 'var(--text)' }}>
            Ascent<span style={{ color: '#E4A83C' }}>gen</span>
          </div>
          <div className="font-cormorant italic text-sm" style={{ color: 'var(--text3)' }}>
            Heat. Rhythm. Ascent.
          </div>
        </div>
      </div>

      <h2 className="font-cinzel text-3xl sm:text-4xl tracking-widest uppercase text-center mb-3" style={{ color: 'var(--text)' }}>
        Begin your ascent.
      </h2>
      <p className="font-jost text-sm text-center mb-8" style={{ color: 'var(--text2)' }}>
        Everything you need to track your metabolic recovery.
      </p>

      {/* Feature list */}
      <div className="w-full max-w-md mb-8 space-y-2">
        {FEATURES.map((f) => (
          <div key={f} className="flex items-start gap-3">
            <div className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: '#E4A83C' }} />
            <p className="font-jost text-sm" style={{ color: 'var(--text2)' }}>{f}</p>
          </div>
        ))}
      </div>

      {/* Plan cards */}
      <div className="w-full max-w-md grid grid-cols-2 gap-3 mb-4">
        {/* Monthly */}
        <button
          onClick={() => setSelectedPlan('monthly')}
          className="flex flex-col items-center px-4 py-5 transition-all"
          style={{
            backgroundColor: selectedPlan === 'monthly' ? 'rgba(200,132,26,0.1)' : 'var(--panel)',
            border: selectedPlan === 'monthly' ? '1px solid rgba(200,132,26,0.5)' : '1px solid var(--line)',
          }}
        >
          <span className="font-cinzel text-sm tracking-widest uppercase mb-1" style={{ color: 'var(--text)' }}>Monthly</span>
          <span className="font-cinzel text-2xl mb-1" style={{ color: selectedPlan === 'monthly' ? '#E4A83C' : 'var(--text)' }}>$9.99</span>
          <span className="font-jost text-xs" style={{ color: 'var(--text3)' }}>/month</span>
        </button>

        {/* Annual */}
        <button
          onClick={() => setSelectedPlan('annual')}
          className="flex flex-col items-center px-4 py-5 transition-all relative"
          style={{
            backgroundColor: selectedPlan === 'annual' ? 'rgba(200,132,26,0.1)' : 'var(--panel)',
            border: '1px solid rgba(200,132,26,0.4)',
          }}
        >
          <span
            className="absolute -top-2.5 left-1/2 -translate-x-1/2 font-jost text-xs px-2 py-0.5 whitespace-nowrap"
            style={{ backgroundColor: 'rgba(200,132,26,0.2)', color: '#E4A83C', border: '1px solid rgba(200,132,26,0.4)' }}
          >
            Best value, Save 42%
          </span>
          <span className="font-cinzel text-sm tracking-widest uppercase mb-1" style={{ color: 'var(--text)' }}>Annual</span>
          <span className="font-cinzel text-2xl mb-1" style={{ color: '#E4A83C' }}>$69.99</span>
          <span className="font-jost text-xs" style={{ color: 'var(--text3)' }}>/year</span>
        </button>
      </div>

      {/* CTA */}
      <button
        onClick={handleCheckout}
        disabled={loading}
        className="w-full max-w-md py-4 font-jost text-sm tracking-widest uppercase transition-all mb-3"
        style={{
          backgroundColor: loading ? 'rgba(200,132,26,0.1)' : 'rgba(200,132,26,0.18)',
          color: '#E4A83C',
          border: '1px solid rgba(200,132,26,0.4)',
          minHeight: 52,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
        onMouseEnter={e => { if (!loading) e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.28)'; }}
        onMouseLeave={e => { if (!loading) e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.18)'; }}
      >
        {loading ? 'Redirecting to checkout...' : 'Start 7-day free trial'}
      </button>

      <p className="font-jost text-xs text-center mb-2" style={{ color: 'var(--text3)' }}>
        No charge until day 8. Cancel any time.
      </p>

      {error && (
        <p className="font-jost text-xs text-center mt-2" style={{ color: '#E07070' }}>{error}</p>
      )}
    </div>
  );
}

export default function OnboardingFlow() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [sex, setSex] = useState('');
  const [symptoms, setSymptoms] = useState([]);
  const [familiarity, setFamiliarity] = useState('');
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [agreedMedical, setAgreedMedical] = useState(false);
  const [loading, setLoading] = useState(false);
  // OnboardingFlow is only rendered by DashboardGate when user has no subscription.
  // So we can show immediately — no async check needed.
  // The only reason to NOT show is if user already completed onboarding (has subscription).
  // DashboardGate already handles that check before rendering this component.

  const canAdvanceStep = () => {
    if (step === 1) return name.trim().length > 0;
    if (step === 2) return sex !== '';
    if (step === 3) return symptoms.length > 0;
    if (step === 4) return familiarity !== '';
    if (step === 8) return agreedTerms && agreedMedical;
    return true;
  };

  const handleNext = async () => {
    setLoading(true);
    try {
      if (step === 1) {
        await base44.auth.updateMe({ first_name: name.trim() });
      }
      if (step === 2) {
        await base44.auth.updateMe({ biological_sex: sex });
      }
      if (step === 3) {
        await base44.auth.updateMe({ onboarding_symptoms: symptoms.join(',') });
      }
      if (step === 4) {
        await base44.auth.updateMe({ onboarding_familiarity: familiarity });
      }
    } catch {
      // Non-blocking
    }
    setLoading(false);
    setStep(s => s + 1);
  };

  const handleBack = () => setStep(s => s - 1);

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto"
      style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}
    >
      {/* Ambient top glow */}
      <div
        className="fixed top-0 left-0 right-0 h-px pointer-events-none"
        style={{ background: 'linear-gradient(to right, transparent, rgba(200,132,26,0.4), transparent)' }}
      />

      <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12">
        <div className="w-full max-w-lg">
          {step < 9 && <ProgressBar step={step} />}

          {step === 1 && (
            <>
              <StepName name={name} setName={setName} onNext={handleNext} />
              <NavButtons step={step} onBack={handleBack} onNext={handleNext} nextDisabled={!canAdvanceStep()} loading={loading} />
            </>
          )}

          {step === 2 && (
            <>
              <StepSex value={sex} setValue={setSex} />
              <NavButtons step={step} onBack={handleBack} onNext={handleNext} nextDisabled={!canAdvanceStep()} loading={loading} />
            </>
          )}

          {step === 3 && (
            <>
              <StepSymptoms selected={symptoms} setSelected={setSymptoms} />
              <NavButtons step={step} onBack={handleBack} onNext={handleNext} nextDisabled={!canAdvanceStep()} loading={loading} />
            </>
          )}

          {step === 4 && (
            <>
              <StepFamiliarity value={familiarity} setValue={setFamiliarity} />
              <NavButtons step={step} onBack={handleBack} onNext={handleNext} nextDisabled={!canAdvanceStep()} loading={loading} />
            </>
          )}

          {step === 5 && (
            <>
              <StepEducation
                heading="Heat."
                subheading="Your metabolic baseline."
                body="Waking temperature, taken in bed before getting up, is the most direct daily signal of thyroid output and metabolic rate. Post-meal temperature shows whether your body responds to food with increased heat. Together they tell you whether your metabolism is running warm or running cold."
                cue="Oral or axillary. Same thermometer, same time, every day."
              />
              <NavButtons step={step} onBack={handleBack} onNext={handleNext} nextDisabled={false} loading={loading} />
            </>
          )}

          {step === 6 && (
            <>
              <StepEducation
                heading="Rhythm."
                subheading="How your heart confirms the signal."
                body="Waking and post-meal pulse complement temperature. A calm pulse with warm temps is a generative pattern. A high or erratic pulse with cold temps suggests stress hormone dominance, your body compensating for low thyroid output with adrenaline. Both readings together paint an accurate metabolic picture."
                cue="Count for a full 60 seconds. Use the in-app timer."
              />
              <NavButtons step={step} onBack={handleBack} onNext={handleNext} nextDisabled={false} loading={loading} />
            </>
          )}

          {step === 7 && (
            <>
              <StepEducation
                heading="Ascent."
                subheading="Your Generative Quotient."
                body="GQ is a 0-100 score built from how close your readings are to warm, generative targets and how stable they are over time. Dormant. Kindling. Ascending. After 7 days of readings your score appears and updates daily as your data grows."
                cue="The signal gets clearer every week you track."
              />
              <NavButtons step={step} onBack={handleBack} onNext={handleNext} nextDisabled={false} loading={loading} />
            </>
          )}

          {step === 8 && (
            <>
              <StepConsent
                agreedTerms={agreedTerms}
                setAgreedTerms={setAgreedTerms}
                agreedMedical={agreedMedical}
                setAgreedMedical={setAgreedMedical}
              />
              <NavButtons step={step} onBack={handleBack} onNext={handleNext} nextDisabled={!canAdvanceStep()} loading={loading} nextLabel="See Pricing" />
            </>
          )}

          {step === 9 && (
            <StepPaywall />
          )}
        </div>
      </div>
    </div>
  );
}