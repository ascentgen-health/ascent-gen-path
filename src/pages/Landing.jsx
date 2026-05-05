import { useEffect } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';

const SignInButton = ({ label = 'Sign in', variant = 'ghost' }) => (
  <button
    onClick={() => base44.auth.redirectToLogin('/')}
    className="font-jost tracking-widest uppercase transition-all"
    style={
      variant === 'primary'
        ? {
            padding: '0.875rem 2.5rem',
            fontSize: '0.875rem',
            backgroundColor: 'rgba(200,132,26,0.18)',
            color: '#E4A83C',
            border: '1px solid rgba(200,132,26,0.4)',
          }
        : {
            padding: '0.5rem 1rem',
            fontSize: '0.75rem',
            color: 'var(--text2)',
            border: '1px solid var(--line)',
          }
    }
    onMouseEnter={e => {
      if (variant === 'primary') e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.28)';
      else e.currentTarget.style.borderColor = 'rgba(200,132,26,0.4)';
    }}
    onMouseLeave={e => {
      if (variant === 'primary') e.currentTarget.style.backgroundColor = 'rgba(200,132,26,0.18)';
      else e.currentTarget.style.borderColor = 'var(--line)';
    }}
  >
    {label}
  </button>
);

export default function Landing() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) window.location.href = '/';
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg)', color: 'var(--text)' }}>

      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 relative"
        style={{ borderBottom: '1px solid var(--line)', backgroundColor: 'var(--panel)' }}
      >
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(to right, transparent, rgba(200,132,26,0.4), transparent)' }} />
        <div>
          <div className="font-cinzel text-lg tracking-widest uppercase" style={{ color: 'var(--text)' }}>
            Ascent<span style={{ color: '#E4A83C' }}>gen</span>
          </div>
          <div className="font-cormorant italic text-sm" style={{ color: 'var(--text3)' }}>Heat. Rhythm. Ascent.</div>
        </div>
        <SignInButton label="Sign in" />
      </header>

      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-24 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(200,132,26,0.06) 0%, transparent 65%)' }} />
        <div className="relative max-w-2xl">
          <p className="font-jost text-xs tracking-widest uppercase mb-8" style={{ color: 'rgba(200,132,26,0.6)' }}>
            For the ones whose labs come back normal
          </p>
          <h1 className="font-cinzel text-4xl sm:text-6xl tracking-wider uppercase mb-8 leading-tight" style={{ color: 'var(--text)', letterSpacing: '0.05em' }}>
            You feel terrible.<br />
            <span style={{ color: '#E4A83C' }}>Your doctor says you're fine.</span>
          </h1>
          <p className="font-jost text-lg leading-relaxed mb-6 max-w-xl mx-auto" style={{ color: 'var(--text2)' }}>
            Depression. Exhaustion. Hair loss. Chronic inflammation. Weight that won't shift.
            You've run the tests. Everything is normal. You've been offered antidepressants,
            told to eat less, told it's stress.
          </p>
          <p className="font-jost text-lg leading-relaxed mb-12 max-w-xl mx-auto" style={{ color: 'var(--text2)' }}>
            The question worth asking: are the tests measuring the right thing?
          </p>
          <SignInButton label="Generate your ascent →" variant="primary" />
          <p className="font-jost text-sm mt-4" style={{ color: 'var(--text3)' }}>
            7-day free trial. Then $9.99/month or $69.99/year.
          </p>
        </div>
      </section>

      {/* Symptom list */}
      <section className="px-6 py-16 max-w-2xl mx-auto w-full">
        <p className="font-jost text-xs tracking-widest uppercase mb-3 text-center" style={{ color: 'var(--text3)' }}>
          Does any of this sound familiar
        </p>
        <p className="font-cormorant italic text-3xl text-center mb-10" style={{ color: 'var(--text2)' }}>
          The symptoms without a clean explanation
        </p>
        <div className="space-y-1">
          {[
            'Depression and low energy with no clear cause',
            'Chronic inflammation — psoriasis, eczema, joint pain',
            'Hair loss that gets worse despite doing everything right',
            'Always cold, especially hands and feet',
            'High anxiety, poor sleep, wired but exhausted',
            'Weight that does not respond to diet or exercise',
            'A vague autoimmune diagnosis with no clear treatment path',
          ].map(s => (
            <div key={s} className="flex items-start gap-4 px-6 py-4" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
              <div className="w-1.5 h-1.5 rounded-full mt-2.5 shrink-0" style={{ backgroundColor: '#E07070' }} />
              <p className="font-jost text-base leading-relaxed" style={{ color: 'var(--text2)' }}>{s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Doctor dismissals */}
      <section className="px-6 py-16 relative" style={{ backgroundColor: 'var(--panel)' }}>
        <div className="max-w-2xl mx-auto">
          <p className="font-jost text-xs tracking-widest uppercase mb-3 text-center" style={{ color: 'var(--text3)' }}>
            What you keep hearing
          </p>
          <p className="font-cormorant italic text-3xl text-center mb-10" style={{ color: 'var(--text2)' }}>
            Four sentences that end the conversation
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
            {[
              { quote: 'Your labs are normal.', sub: 'TSH in range. Nothing to treat.' },
              { quote: 'You should lose weight.', sub: 'Or lower your cholesterol.' },
              { quote: 'Have you tried antidepressants?', sub: 'Or anxiety medication.' },
              { quote: "It's probably just stress.", sub: 'Come back in six months.' },
            ].map(({ quote, sub }) => (
              <div key={quote} className="px-6 py-5" style={{ border: '1px solid rgba(224,112,112,0.2)', backgroundColor: 'rgba(224,112,112,0.04)' }}>
                <p className="font-cormorant italic text-xl mb-2" style={{ color: '#E07070' }}>"{quote}"</p>
                <p className="font-jost text-sm" style={{ color: 'var(--text3)' }}>{sub}</p>
              </div>
            ))}
          </div>
          <p className="font-jost text-base leading-relaxed text-center max-w-lg mx-auto" style={{ color: 'var(--text2)' }}>
            Standard thyroid testing measures whether a signal is being sent from the pituitary.
            It does not measure whether your cells are acting on it.
            Temperature and pulse do.
          </p>
        </div>
      </section>

      {/* The science */}
      <section className="px-6 py-20 max-w-2xl mx-auto w-full">
        <p className="font-jost text-xs tracking-widest uppercase mb-6 text-center" style={{ color: 'rgba(200,132,26,0.6)' }}>
          The missing signal
        </p>
        <h2 className="font-cinzel text-2xl sm:text-4xl tracking-wider uppercase mb-10 leading-tight text-center" style={{ color: 'var(--text)' }}>
          Your waking temperature tells you<br />what your labs cannot.
        </h2>
        <div className="space-y-6">
          <p className="font-jost text-base leading-relaxed" style={{ color: 'var(--text2)' }}>
            A body generating adequate energy runs warm. Waking temperatures consistently in the high 97s to low 98s°F. A calm, responsive pulse. A noticeable rise in both after a meal. These are not vague wellness metrics — they are direct outputs of cellular energy production driven by thyroid hormone.
          </p>
          <p className="font-jost text-base leading-relaxed" style={{ color: 'var(--text2)' }}>
            When these numbers are consistently low or flat, it points to suppressed metabolic function — often years before standard labs show anything outside the reference range.
          </p>
          <p className="font-jost text-base leading-relaxed" style={{ color: 'var(--text2)' }}>
            Ascentgen was built to track exactly this. Two readings a day. One score. Plain interpretation of what your metabolism is actually doing.
          </p>
        </div>

        {/* Framework */}
        <div className="mt-10 px-6 py-5" style={{ border: '1px solid var(--line)', backgroundColor: 'var(--panel)' }}>
          <p className="font-jost text-xs tracking-widest uppercase mb-3" style={{ color: 'var(--text3)' }}>Built on</p>
          <p className="font-jost text-base leading-relaxed" style={{ color: 'var(--text2)' }}>
            Bioenergetic and pro-metabolic principles developed by <span style={{ color: '#E4A83C' }}>Dr. Raymond Peat</span>, physiologist and researcher, who identified temperature and pulse as the most direct available indicators of thyroid function and metabolic rate. Pro-thyroid. Pro-oxidative metabolism. Against the idea that fatigue, cold, and depression are inevitable.
          </p>
        </div>

        {/* Founder note */}
        <div className="mt-4 px-6 py-6" style={{ border: '1px solid rgba(200,132,26,0.2)', backgroundColor: 'rgba(200,132,26,0.03)' }}>
          <p className="font-jost text-xs tracking-widest uppercase mb-4" style={{ color: 'rgba(200,132,26,0.5)' }}>Why this was built</p>
          <p className="font-cormorant italic text-xl leading-relaxed mb-4" style={{ color: 'var(--text2)' }}>
            "I spent years dealing with depression, hair loss, psoriasis, and exhaustion that I couldn't explain. Every lab came back normal. I was offered antidepressants, told to lose weight, told it was stress. It wasn't until I found Dr. Raymond Peat's work and started tracking my temperature and pulse daily that I saw what was actually happening — a functional hypothyroid pattern that no standard panel had picked up. My numbers started moving within the first month of targeted work. So did my symptoms. I built Ascentgen because no tool existed to track this properly."
          </p>
          <p className="font-jost text-sm" style={{ color: 'var(--text3)' }}>Ben, Founder of Ascentgen</p>
        </div>
      </section>

      {/* What you get */}
      <section className="px-6 py-16 max-w-2xl mx-auto w-full">
        <p className="font-jost text-xs tracking-widest uppercase mb-3 text-center" style={{ color: 'var(--text3)' }}>What Ascentgen gives you</p>
        <p className="font-cormorant italic text-3xl text-center mb-10" style={{ color: 'var(--text2)' }}>A daily instrument panel for your metabolism</p>
        <div className="space-y-1">
          {[
            { title: 'Generative Quotient (GQ)', body: 'A 0-100 score built from how close your readings are to warm, generative targets and how consistent they are over time. Dormant. Kindling. Ascending. Updated daily.' },
            { title: 'Generative Signal Panel', body: 'What your readings suggest about thyroid output, adrenal load, and how your metabolism responds to food — interpreted in plain language, not lab jargon.' },
            { title: 'GQ vs Context', body: 'See how sleep, stress, and weight correlate with your score over time. The patterns that emerge here are often clearer than any single data point.' },
            { title: 'Pattern Tags', body: 'Cold & Slow. Hot but Wired. Warm & Steady. A daily read on how your four metrics are moving together.' },
          ].map(({ title, body }) => (
            <div key={title} className="px-6 py-5" style={{ backgroundColor: 'var(--panel)', border: '1px solid var(--line)' }}>
              <div className="font-cinzel text-sm tracking-widest uppercase mb-2" style={{ color: 'var(--text)' }}>{title}</div>
              <div className="font-jost text-base leading-relaxed" style={{ color: 'var(--text2)' }}>{body}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="px-6 py-16 max-w-2xl mx-auto w-full">
        <p className="font-jost text-xs tracking-widest uppercase mb-3 text-center" style={{ color: 'var(--text3)' }}>Simple by design</p>
        <p className="font-cormorant italic text-3xl text-center mb-10" style={{ color: 'var(--text2)' }}>How it works</p>
        <div className="space-y-8">
          {[
            { n: '01', title: 'Measure', body: 'Waking temperature and pulse before getting out of bed. Post-meal temperature and pulse 40-60 minutes after eating. A thermometer and your fingers. Nothing else required.' },
            { n: '02', title: 'Log', body: 'Enter your four readings plus optional sleep, stress, and weight. Under two minutes. The in-app timer handles the 60-second pulse count.' },
            { n: '03', title: 'Ascend', body: 'Your Generative Quotient appears after seven days and updates daily. Watch how it shifts as you adjust sleep, food, supplements, and routines. The data shows you what is actually moving.' },
          ].map(({ n, title, body }) => (
            <div key={n} className="flex gap-6 items-start">
              <div className="font-cinzel text-3xl shrink-0 w-12 text-right pt-1" style={{ color: 'rgba(200,132,26,0.3)' }}>{n}</div>
              <div>
                <div className="font-cinzel text-sm tracking-widest uppercase mb-2" style={{ color: 'var(--text)' }}>{title}</div>
                <div className="font-jost text-base leading-relaxed" style={{ color: 'var(--text2)' }}>{body}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tiers */}
      <section className="px-6 py-16 max-w-2xl mx-auto w-full">
        <p className="font-jost text-xs tracking-widest uppercase mb-3 text-center" style={{ color: 'var(--text3)' }}>The three states</p>
        <p className="font-cormorant italic text-3xl text-center mb-10" style={{ color: 'var(--text2)' }}>Where are you right now?</p>
        <div className="space-y-3">
          {[
            {
              band: 'Dormant', range: 'GQ 0-69', color: '#E07070',
              desc: 'Temps running cold, pulse sluggish or erratic, little response to food. Stress hormones are compensating for low thyroid output. This is where most people with these symptoms are sitting — and where daily tracking gives you the clearest signal of what to change.',
            },
            {
              band: 'Kindling', range: 'GQ 70-89', color: '#E4A83C',
              desc: 'Warming up, becoming more stable. Temperatures rising toward the high 97s and 98s, pulse settling. The changes you make here have the most visible effect.',
            },
            {
              band: 'Ascending', range: 'GQ 90-100', color: '#7AAE7A',
              desc: 'Warm, steady, generative. Clear post-meal rises, calm resting pulse, consistent waking temps. This is where real metabolic momentum lives.',
            },
          ].map(({ band, range, color, desc }) => (
            <div key={band} className="px-6 py-5 flex gap-5 items-start" style={{ backgroundColor: 'var(--panel)', border: `1px solid ${color}33` }}>
              <div className="shrink-0 text-center" style={{ minWidth: 80 }}>
                <div className="font-cinzel text-sm tracking-widest" style={{ color }}>{band}</div>
                <div className="font-jost text-xs mt-1" style={{ color: `${color}88` }}>{range}</div>
              </div>
              <p className="font-jost text-base leading-relaxed pt-0.5" style={{ color: 'var(--text2)' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 100%, rgba(200,132,26,0.06) 0%, transparent 65%)' }} />
        <div className="relative max-w-lg mx-auto">
          <p className="font-cormorant italic text-3xl sm:text-4xl mb-6 leading-snug" style={{ color: 'var(--text)' }}>
            You already know something is off.<br />
            <span style={{ color: 'var(--text2)' }}>Now you can track whether it's changing.</span>
          </p>
          <p className="font-jost text-base leading-relaxed mb-12" style={{ color: 'var(--text3)' }}>
            Two readings a day. One score. A clear picture of what your metabolism is actually doing.
          </p>
          <SignInButton label="Generate your ascent →" variant="primary" />
          <p className="font-jost text-sm mt-4" style={{ color: 'var(--text3)' }}>
            7-day free trial. $9.99/month or $69.99/year after. Cancel any time.
          </p>
          <p className="font-jost text-sm mt-2" style={{ color: 'var(--text3)' }}>
            Already have an account?{' '}
            <button onClick={() => base44.auth.redirectToLogin('/')} style={{ color: '#E4A83C', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 'inherit' }}>
              Sign in
            </button>
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-6 text-center" style={{ borderTop: '1px solid var(--line)' }}>
        <div className="flex justify-center gap-6 mb-3">
          <a href="/privacy" className="font-jost text-xs" style={{ color: 'var(--text3)', textDecoration: 'underline' }}>Privacy Policy</a>
          <a href="/terms" className="font-jost text-xs" style={{ color: 'var(--text3)', textDecoration: 'underline' }}>Terms of Service</a>
        </div>
        <p className="font-jost text-sm" style={{ color: 'var(--text3)' }}>
          Ascentgen is an educational self-tracking tool, not a medical device. Not a substitute for clinical judgment.
        </p>
      </footer>

    </div>
  );
}
