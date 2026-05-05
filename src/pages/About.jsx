import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const CollapsibleSection = ({ title, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-1 overflow-hidden" style={{ border: '1px solid var(--line)' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 transition-all"
        style={{ backgroundColor: open ? 'rgba(200,132,26,0.06)' : 'transparent' }}
      >
        <h2 className="font-cinzel text-base tracking-widest uppercase text-left" style={{ color: 'var(--text)' }}>
          {title}
        </h2>
        <ChevronDown
          size={16}
          style={{
            color: 'var(--text3)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease',
            flexShrink: 0,
            marginLeft: '1rem',
          }}
        />
      </button>
      {open && (
        <div className="px-5 pb-5 border-t" style={{ borderColor: 'var(--line)' }}>
          {children}
        </div>
      )}
    </div>
  );
};

const Bullet = ({ label, desc }) => (
  <div className="flex gap-3 py-1.5">
    <div className="w-1 h-1 rounded-full mt-2 shrink-0" style={{ backgroundColor: '#C8841A' }} />
    <div>
      {label && <span className="font-jost text-sm font-medium" style={{ color: 'var(--text)' }}>{label}, </span>}
      <span className="font-jost text-xs leading-relaxed" style={{ color: 'var(--text2)' }}>{desc}</span>
    </div>
  </div>
);

const FaqItem = ({ question, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-0.5 overflow-hidden" style={{ border: '1px solid var(--line)' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 transition-all text-left"
        style={{ backgroundColor: open ? 'rgba(200,132,26,0.04)' : 'transparent' }}
      >
        <span className="font-cinzel text-sm tracking-widest uppercase" style={{ color: 'var(--text)' }}>
          {question}
        </span>
        <ChevronDown
          size={14}
          style={{
            color: 'var(--text3)',
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease',
            flexShrink: 0,
            marginLeft: '1rem',
          }}
        />
      </button>
      {open && (
        <div className="px-4 pb-4 pt-3 border-t font-jost text-sm leading-relaxed" style={{ borderColor: 'var(--line)', color: 'var(--text2)' }}>
          {children}
        </div>
      )}
    </div>
  );
};

export default function About() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-8">

      <div className="mb-10 flex items-center gap-4">
        <div className="w-px h-10 shrink-0" style={{ background: 'linear-gradient(to bottom, transparent, #C8841A, transparent)' }} />
        <div>
          <h1 className="font-cinzel text-xl tracking-widest uppercase" style={{ color: 'var(--text)' }}>About</h1>
          <p className="font-cormorant italic text-lg leading-snug" style={{ color: 'var(--text2)' }}>
            Meaning, methods, and metabolic signals
          </p>
        </div>
      </div>

      <div className="mb-8 font-jost text-sm leading-relaxed" style={{ color: 'var(--text2)' }}>
        <p>
          Ascentgen tracks waking and post-meal temperature and pulse to compute a Generative Quotient (GQ),
          a daily instrument panel showing whether your metabolism is warming, stabilizing, and ascending over time.
          Built on a bioenergetic framework and designed for both newcomers and experienced practitioners.
        </p>
      </div>

      <div className="space-y-1">

        <CollapsibleSection title="What this app is and why it works">
          <div className="space-y-3 font-jost text-sm leading-relaxed pt-4" style={{ color: 'var(--text2)' }}>
            <p>
              A body with adequate thyroid function runs warm and steady, waking temperatures in the high 97s to 98s°F,
              a calm responsive pulse, and a clear rise in both after eating. When these are missing, it is a signal
              worth paying attention to.
            </p>
            <p>
              Most health tracking apps count steps or calories. Ascentgen tracks something more fundamental:
              how much heat your body generates and how rhythmically your heart responds to food and rest.
              These two signals reveal more about thyroid and metabolic function than most standard lab panels.
            </p>
            <p>
              Conventional thyroid testing (TSH, T4) often misses suppressed cellular metabolism. A TSH within
              range means your pituitary is sending a normal signal, not that your cells are acting on it.
              Temperature is a more direct answer. Consistently low waking temps are the clearest available
              indicator of suppressed thyroid output, regardless of what labs show.
            </p>
            <p className="font-cormorant italic text-base" style={{ color: 'var(--text3)' }}>
              Ascentgen is a compass, not a prescription. It shows you whether what you are doing is working.
            </p>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="How to measure">
          <div className="space-y-4 font-jost text-sm leading-relaxed pt-4" style={{ color: 'var(--text2)' }}>
            <div>
              <p className="font-jost text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Waking readings, in bed, before getting up</p>
              <p>
                Take temperature before moving, talking, or using your phone. Oral: thermometer under tongue
                for at least 10 minutes. Axillary: armpit for at least 15 minutes or until stable.
                Count pulse for a full 60 seconds. Use the in-app timer.
              </p>
            </div>
            <div>
              <p className="font-jost text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Post-meal readings, 40–60 minutes after a substantial meal</p>
              <p>
                A full meal with protein, carbohydrate, and fat, not a snack. This is when digestion
                should be generating heat. Same thermometer location, same counting protocol.
              </p>
            </div>
            <p className="text-xs" style={{ color: 'var(--text3)' }}>
              Same thermometer, same location, same timing every day. One reading is noise. A week is a pattern. A month is a signal you can act on.
            </p>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="What each reading tells you">
          <div className="space-y-2 pt-4">
            <Bullet
              label="Waking temperature"
              desc="Baseline metabolic rate, how much heat your cells produce overnight. Below 97.4°F consistently is a common indicator of suppressed thyroid output."
            />
            <Bullet
              label="Post-meal temperature"
              desc="Metabolic response to food. A rise of 0.5–1°F or more after eating shows your cells are using fuel for heat and energy. Flat or falling means the opposite."
            />
            <Bullet
              label="Waking pulse"
              desc="65–85 bpm at rest suggests a healthy balance of thyroid and adrenal tone. Very low pulse with cold temps often means sluggish metabolism, not fitness. High pulse with cold temps is a stress hormone pattern."
            />
            <Bullet
              label="Post-meal pulse"
              desc="A modest rise of 5–15 bpm after eating is normal and generative. A spike suggests stress response to food. No change at all suggests blunted metabolic activity."
            />
            <Bullet
              label="Sleep hours"
              desc="The single most reliable predictor of next-day GQ. Logged to surface correlations over time."
            />
            <Bullet
              label="Stress level"
              desc="High subjective stress often precedes GQ drops by 1–2 days, a useful leading indicator."
            />
            <Bullet
              label="Notes"
              desc="Food quality, supplements, training load, illness, context that makes patterns interpretable."
            />
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Generative Quotient (GQ)">
          <div className="space-y-4 font-jost text-sm leading-relaxed pt-4" style={{ color: 'var(--text2)' }}>
            <p>
              GQ is a 0–100 score combining how close your readings are to warm, generative targets
              and how stable they are over time. It is not a lab value or a diagnosis, it is a
              shorthand for how well your metabolism is functioning right now.
            </p>
            <div className="space-y-2">
              <Bullet label="Formula" desc="35% temperature closeness to target + 35% pulse closeness to target + 30% stability across both." />
              <Bullet label="Windows" desc="7-day and 14-day in the free tier. 30-day and 90-day in Premium, longer windows reveal slower trends." />
              <Bullet label="Minimum data" desc="At least 7 days of readings required. Before that the app shows a building state, not enough signal yet." />
            </div>
            <p className="font-cormorant italic text-base" style={{ color: 'var(--text3)' }}>
              The goal is not a perfect number, it is movement from Dormant toward Kindling and Ascending.
            </p>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="GQ bands: Dormant, Kindling, Ascending">
          <div className="space-y-4 pt-4">
            {[
              {
                band: 'Dormant', range: '0–69', color: '#E07070',
                desc: 'Temps sit low, pulse is slow or erratic, post-meal readings barely rise. Stress hormones are likely compensating for low thyroid output. A starting point, not a verdict.',
              },
              {
                band: 'Kindling', range: '70–89', color: '#E4A83C',
                desc: 'Warming and becoming more responsive. Temps rising toward the high 97s–98s°F, pulse more lively but not frantic. Small consistent changes have the most visible impact here.',
              },
              {
                band: 'Ascending', range: '90–100', color: '#7AAE7A',
                desc: 'Warm, steady, generative. Clear post-meal rises, calm pulse, consistent temps. This is where real metabolic momentum, repair, and regeneration live.',
              },
            ].map(({ band, range, color, desc }) => (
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
            <p className="font-jost text-xs pt-1" style={{ color: 'var(--text3)' }}>
              A Dormant week is a prompt to ask why, sleep, food, stress, illness, or something else.
            </p>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Pattern tags">
          <div className="space-y-4 font-jost text-sm leading-relaxed pt-4" style={{ color: 'var(--text2)' }}>
            <p>Pattern tags describe how your readings move together on a given day:</p>
            <div className="space-y-4">
              {[
                {
                  tag: 'Warm & Steady', color: '#7AAE7A',
                  desc: 'Temps and pulse in a warm, comfortable range with small day-to-day swings. Thyroid and metabolic output working together, adrenal load low.',
                },
                {
                  tag: 'Cold & Slow', color: '#E07070',
                  desc: 'Temps stay low and pulse lags even with calories and rest. Thyroid output suppressed, metabolic rate low, body not generating adequate heat.',
                },
                {
                  tag: 'Hot but Wired', color: '#E4A83C',
                  desc: 'Pulse elevated or erratic while temperatures stay low or borderline. Adrenaline compensating for low thyroid output, common and often overlooked.',
                },
              ].map(({ tag, color, desc }) => (
                <div key={tag} className="flex gap-4 items-start">
                  <div
                    className="font-cormorant italic text-sm shrink-0 px-3 py-1 whitespace-nowrap"
                    style={{ color, border: `1px solid ${color}40`, backgroundColor: `${color}15` }}
                  >
                    {tag}
                  </div>
                  <div className="font-jost text-xs leading-relaxed pt-1" style={{ color: 'var(--text2)' }}>
                    {desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Frequently Asked Questions">
          <div className="pt-4 space-y-1">

            <p className="font-jost text-xs tracking-widest uppercase mt-2 mb-3" style={{ color: 'rgba(200,132,26,0.6)' }}>The App</p>

            <FaqItem question="What is the Generative Quotient (GQ)?">
              GQ is a 0 to 100 score that reflects how closely and consistently your temperature and pulse align with warm, generative metabolic targets. It is calculated from your last 7 or 14 days of readings. Below 70 is Dormant. 70 to 89 is Kindling. 90 and above is Ascending. It is not a medical value or diagnosis. It is a daily instrument reading of your metabolic state.
            </FaqItem>
            <FaqItem question="How long until I see my GQ score?">
              GQ requires at least 7 days of readings to calculate. Before that the dashboard shows a building state with a day tracker. After 7 days your score appears and updates daily as new readings come in.
            </FaqItem>
            <FaqItem question="Why do I need both waking and post-meal readings?">
              Waking temperature shows your baseline metabolic rate, how much heat your cells produce at rest. Post-meal temperature shows whether your metabolism responds to food with increased oxidation. Together they give a complete picture. Either alone is useful, but both together is what allows accurate GQ calculation.
            </FaqItem>
            <FaqItem question="What thermometer should I use?">
              Any consistent thermometer works: oral glass, oral digital, or axillary. The most important thing is consistency: same thermometer, same location, same time every day. Oral readings taken before getting out of bed are the most reliable baseline. Axillary readings run approximately 0.5 to 1 degree lower than oral.
            </FaqItem>
            <FaqItem question="Does the app work if I only log temperature and not pulse?">
              Partial data is better than no data. The app will use whatever you log. However GQ accuracy is highest when all four readings are present: waking temp, post-meal temp, waking pulse, and post-meal pulse. Missing fields reduce the signal quality.
            </FaqItem>

            <p className="font-jost text-xs tracking-widest uppercase mt-5 mb-3 pt-4" style={{ color: 'rgba(200,132,26,0.6)', borderTop: '1px solid var(--line)' }}>The Science</p>

            <FaqItem question="Is this based on real science?">
              Yes. Basal body temperature as an indicator of thyroid function was established by Broda Barnes MD in the mid-20th century and has been used clinically for decades. The bioenergetic framework developed by Dr. Raymond Peat extended this work, emphasizing that cellular heat production and pulse are more direct indicators of metabolic rate than most standard lab values. Ascentgen applies these principles in a consistent daily tracking format.
            </FaqItem>
            <FaqItem question="What is the bioenergetic framework?">
              Bioenergetics, as developed by Dr. Raymond Peat PhD, is a framework that places cellular energy production, primarily through oxidative metabolism and thyroid hormone, at the center of health. In this model, a well-functioning metabolism produces heat efficiently, responds to food with increased oxidation, and maintains a calm steady pulse. Temperature and pulse are the most accessible daily readouts of this system.
            </FaqItem>
            <FaqItem question="Is low waking temperature always a thyroid problem?">
              Not always. But it is always worth paying attention to. Consistently low waking temperature can reflect suppressed thyroid output, high cortisol, poor sleep, inadequate carbohydrate intake, or other factors that suppress oxidative metabolism. Ascentgen tracks the signal and lets you see what moves it. It does not diagnose the cause.
            </FaqItem>
            <FaqItem question="Can this replace my doctor or lab work?">
              No. Ascentgen is an educational self-tracking tool and is not a medical device. It does not provide medical advice, diagnosis, or treatment. It is designed to give you more data about your own metabolic patterns, not to replace clinical judgment. Always consult a qualified healthcare provider before making changes to your medication, supplements, or health regimen.
            </FaqItem>

            <p className="font-jost text-xs tracking-widest uppercase mt-5 mb-3 pt-4" style={{ color: 'rgba(200,132,26,0.6)', borderTop: '1px solid var(--line)' }}>Privacy and Data</p>

            <FaqItem question="Is my health data safe?">
              Yes. Your data is stored securely and is only accessible to you. We use industry-standard security measures to protect it. We do not sell your data, share it with advertisers, or use it for any purpose other than providing the Service to you.
            </FaqItem>
            <FaqItem question="Do you sell my data?">
              No. We do not sell, share, or monetize your personal or health data in any way. Ascentgen is a subscription product. Our business model is your subscription fee, not your data.
            </FaqItem>
            <FaqItem question="Can I delete my data?">
              Yes. You can reset all your readings or delete your account entirely from Settings. Deletion removes your data from our systems within 30 days.
            </FaqItem>
            <FaqItem question="What data do you collect?">
              We collect the health data you enter (temperature, pulse, sleep, stress, weight, notes), your name and email for your account, and standard usage data like IP address and browser type collected automatically by any web service. Full details are in our Privacy Policy at ascentgen.health/privacy.
            </FaqItem>
            <FaqItem question="Is Ascentgen HIPAA compliant?">
              Ascentgen is not a covered entity under HIPAA. HIPAA applies to healthcare providers, health insurers, and their business associates. As a consumer self-tracking app, Ascentgen is not subject to HIPAA requirements. Your data is protected under our Privacy Policy and applicable state privacy laws including the California Consumer Privacy Act.
            </FaqItem>

            <p className="font-jost text-xs tracking-widest uppercase mt-5 mb-3 pt-4" style={{ color: 'rgba(200,132,26,0.6)', borderTop: '1px solid var(--line)' }}>Subscription</p>

            <FaqItem question="How does the free trial work?">
              When you subscribe you get 7 days of full access at no charge. Your payment method is collected upfront but not charged until day 8. If you cancel before the trial ends you will not be charged anything.
            </FaqItem>
            <FaqItem question="Can I cancel anytime?">
              Yes. You can cancel your subscription at any time by contacting info@ascentgen.health or using the Cancel Subscription option in Settings. Cancellation takes effect at the end of your current billing period. You keep access until then.
            </FaqItem>
            <FaqItem question="What happens to my data if I cancel?">
              Your data remains in your account and is not deleted when you cancel. If you resubscribe, everything is still there. If you want your data deleted, use the Delete Account option in Settings.
            </FaqItem>
            <FaqItem question="Will I be charged automatically after the trial?">
              Yes. At the end of the 7-day trial your selected plan ($9.99/month or $69.99/year) is charged automatically. You will receive an email reminder before this happens. You can cancel before day 8 to avoid any charge.
            </FaqItem>

          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Influences and disclaimer">
          <div className="space-y-4 font-jost text-sm leading-relaxed pt-4" style={{ color: 'var(--text2)' }}>
            <p>
              Ascentgen is built on the bioenergetic framework of <span style={{ color: '#E4A83C' }}>Dr. Raymond Peat</span>,
              a physiologist whose work emphasized thyroid function, mitochondrial energy production, CO₂, and
              protective steroids as central to health. His core insight: most chronic disease reflects suppressed
              metabolism, and temperature and pulse are more honest guides to metabolic status than most lab values.
              Additional influences include Broda Barnes MD on basal temperature and thyroid, and Hans Selye on stress physiology.
            </p>
            <p>
              Ascentgen is an educational self-tracking tool, not a medical device and not a substitute for
              clinical judgment. It does not diagnose conditions or prescribe treatment. The metabolic signal
              panel interprets readings using general bioenergetic principles, not personalized medical advice.
              Any changes to diet, medication, or supplements should involve a qualified clinician.
            </p>
            <p className="font-cormorant italic text-base" style={{ color: 'var(--text3)' }}>
              If you measure honestly and consistently, Ascentgen will show you whether your system
              is warming, stabilizing, and ascending, or asking for a different approach.
            </p>
          </div>
        </CollapsibleSection>

      </div>
    </div>
  );
}