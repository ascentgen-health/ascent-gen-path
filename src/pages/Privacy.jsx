const sections = [
  {
    heading: 'Introduction',
    body: [
      'Ascentgen ("we," "us," or "our") operates the website and web application located at ascentgen.health (the "Service"). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Service. Please read this policy carefully. If you disagree with its terms, please discontinue use of the Service.',
      'We reserve the right to make changes to this Privacy Policy at any time. We will notify you of significant changes by sending an email to the address associated with your account. Your continued use of the Service after changes are posted constitutes your acceptance of those changes.',
    ],
  },
  {
    heading: 'Information We Collect',
    subheading: 'Information You Provide Directly',
    body: [
      'We collect information you voluntarily provide when you register for an account or use the Service, including:',
    ],
    bullets: [
      'Name (first name)',
      'Email address',
      'Password and account credentials',
      'Health and wellness data: waking temperature, post-meal temperature, waking pulse, post-meal pulse, sleep hours, stress level, and body weight',
      'Biological sex (collected during onboarding to improve measurement accuracy)',
      'Onboarding responses including symptoms and familiarity with bioenergetic principles',
      'Notes and other text you enter alongside your health readings',
      'Billing address and payment information (processed by Stripe; we do not store card numbers)',
    ],
    subheading2: 'Sensitive Personal Information',
    body2: [
      'We collect health data and biometric data (temperature and pulse readings) which are considered sensitive personal information. This data is used solely to provide the Service and generate your Generative Quotient (GQ) score. We do not sell, share, or use this data for advertising purposes.',
    ],
    subheading3: 'Information Collected Automatically',
    body3: [
      'When you use the Service, we automatically collect certain information including:',
    ],
    bullets3: [
      'Log and usage data: IP address, browser type, pages visited, time spent, and other diagnostic information',
      'Device data: device type, operating system, and browser settings',
      'Location data: approximate location derived from your IP address',
    ],
  },
  {
    heading: 'How We Use Your Information',
    body: ['We use the information we collect to:'],
    bullets: [
      'Provide, operate, and maintain the Service',
      'Create and manage your account',
      'Generate your Generative Quotient (GQ) score and metabolic signal analysis',
      'Process payments and manage your subscription through Stripe',
      'Send administrative communications including receipts, account notices, and policy updates',
      'Respond to your inquiries and provide customer support',
      'Identify usage trends to improve the Service',
      'Protect the security and integrity of the Service',
      'Comply with legal obligations',
    ],
  },
  {
    heading: 'Disclosure of Your Information',
    body: [
      'We do not sell your personal information. We may share your information in the following limited circumstances:',
    ],
    bullets: [
      'Service Providers: We share information with third-party vendors who assist in operating the Service, including Stripe for payment processing. These vendors are contractually obligated to protect your information.',
      'Legal Requirements: We may disclose your information if required by law, court order, or governmental authority.',
      'Business Transfers: In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction. We will notify you via email before your information becomes subject to a different privacy policy.',
      'With Your Consent: We may share your information for any other purpose with your explicit consent.',
    ],
  },
  {
    heading: 'Stripe Payment Processing',
    body: [
      'Payments are processed by Stripe, Inc. When you subscribe, your payment information is transmitted directly to Stripe and is subject to Stripe\'s Privacy Policy, available at https://stripe.com/privacy. We store only your Stripe customer ID and subscription status — we do not store your full credit card number, CVV, or bank account details.',
    ],
  },
  {
    heading: 'Data Retention',
    body: [
      'We retain your personal information for as long as your account is active. If you delete your account, we will delete your personal information within 30 days, except where we are required to retain it for legal or accounting purposes.',
    ],
  },
  {
    heading: 'Your Rights and Choices',
    body: ['Depending on your location, you may have the following rights regarding your personal information:'],
    bullets: [
      'Access: Request a copy of the personal information we hold about you',
      'Correction: Request correction of inaccurate information',
      'Deletion: Request deletion of your account and associated data. You can do this directly in the app via Settings > Delete Account.',
      'Portability: Export your reading history as a CSV file via Settings > History > Export CSV',
      'Opt-out: Opt out of email notifications via Settings > Notifications',
    ],
    body2: [
      'To exercise any of these rights, contact us at info@ascentgen.health or submit a request through your account settings at ascentgen.health/settings.',
      'California residents have additional rights under the California Consumer Privacy Act (CCPA) and California Privacy Rights Act (CPRA), including the right to know what personal information is collected, the right to delete personal information, and the right to opt out of the sale of personal information. We do not sell personal information.',
      'For EU, UK, and Swiss residents, we process your data under the legal basis of contract performance (to provide the Service you subscribed to) and legitimate interests (to improve the Service and protect against fraud). You have the right to lodge a complaint with your local data protection authority.',
    ],
  },
  {
    heading: 'Cookies and Tracking Technologies',
    body: [
      'We use cookies and similar tracking technologies to maintain your session and authenticate your account. These are essential cookies required for the Service to function. We do not use tracking cookies for advertising purposes. You can instruct your browser to refuse all cookies, but this may prevent you from using certain features of the Service.',
    ],
  },
  {
    heading: 'Security',
    body: [
      'We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. However, no method of transmission over the Internet or electronic storage is 100% secure. In the event of a data breach affecting your personal information, we will notify you and the relevant authorities as required by applicable law.',
    ],
  },
  {
    heading: 'Children',
    body: [
      'The Service is not directed to individuals under the age of 18. We do not knowingly collect personal information from children. If you believe we have inadvertently collected information from a minor, please contact us at info@ascentgen.health and we will delete it promptly.',
    ],
  },
  {
    heading: 'International Data Transfers',
    body: [
      'Your information may be transferred to and processed in the United States. If you are located in the EU, UK, or Switzerland, we transfer your data in accordance with the European Commission\'s Standard Contractual Clauses.',
    ],
  },
  {
    heading: 'Medical Disclaimer',
    body: [
      'Ascentgen is an educational self-tracking tool and is not a medical device. It does not provide medical advice, diagnosis, or treatment. The Generative Quotient (GQ) score and all related outputs are for informational and educational purposes only. Always consult a qualified healthcare provider before making changes to your diet, medication, supplements, or health regimen.',
    ],
  },
  {
    heading: 'Contact Us',
    body: [
      'If you have questions or concerns about this Privacy Policy or our data practices, please contact us:',
      'Email: info@ascentgen.health',
      'Website: ascentgen.health',
      'Ascentgen · Oceanside, California, United States',
    ],
  },
];

function Bullet({ text }) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-1.5 w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: 'rgba(200,132,26,0.6)' }} />
      <span>{text}</span>
    </li>
  );
}

function Subheading({ text }) {
  return (
    <p className="font-cinzel text-xs tracking-widest uppercase mt-6 mb-2" style={{ color: '#E4A83C' }}>
      {text}
    </p>
  );
}

export default function Privacy() {
  return (
    <div className="min-h-screen px-5 py-10" style={{ backgroundColor: '#080910', color: '#EDE4CE' }}>
      <div className="max-w-2xl mx-auto">

        <a
          href="/"
          className="font-jost text-xs tracking-widest uppercase inline-block mb-10 transition-opacity hover:opacity-70"
          style={{ color: '#E4A83C' }}
        >
          ← Back to Ascentgen
        </a>

        <p className="font-jost text-xs mb-1" style={{ color: 'rgba(237,228,206,0.35)' }}>
          Last updated: May 4, 2026
        </p>
        <h1 className="font-cinzel text-3xl tracking-widest uppercase mb-10" style={{ color: '#EDE4CE' }}>
          Privacy Policy
        </h1>

        <div className="space-y-10">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2
                className="font-cinzel text-sm tracking-widest uppercase mb-4 pb-2"
                style={{ color: '#EDE4CE', borderBottom: '1px solid rgba(237,228,206,0.08)' }}
              >
                {s.heading}
              </h2>

              <div className="font-jost text-sm leading-relaxed space-y-3" style={{ color: 'rgba(237,228,206,0.7)' }}>
                {s.body?.map((p, i) => <p key={i}>{p}</p>)}

                {s.bullets && (
                  <ul className="space-y-2 pl-1">
                    {s.bullets.map((b, i) => <Bullet key={i} text={b} />)}
                  </ul>
                )}

                {s.subheading && <Subheading text={s.subheading} />}
                {s.body2?.map((p, i) => <p key={i}>{p}</p>)}
                {s.bullets2 && (
                  <ul className="space-y-2 pl-1">
                    {s.bullets2.map((b, i) => <Bullet key={i} text={b} />)}
                  </ul>
                )}

                {s.subheading2 && <Subheading text={s.subheading2} />}
                {s.subheading3 && <Subheading text={s.subheading3} />}
                {s.body3?.map((p, i) => <p key={i}>{p}</p>)}
                {s.bullets3 && (
                  <ul className="space-y-2 pl-1">
                    {s.bullets3.map((b, i) => <Bullet key={i} text={b} />)}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-16 pt-6" style={{ borderTop: '1px solid rgba(237,228,206,0.08)' }}>
          <p className="font-jost text-xs" style={{ color: 'rgba(237,228,206,0.3)' }}>
            © 2026 Ascentgen. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}