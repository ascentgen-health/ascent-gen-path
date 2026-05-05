const sections = [
  {
    heading: 'Agreement to Terms',
    body: [
      'These Terms of Service ("Terms") constitute a legally binding agreement between you and Ascentgen ("we," "us," or "our"), governing your access to and use of the website and web application located at ascentgen.health (the "Service"). By accessing or using the Service, you confirm that you are at least 18 years of age, have read and understood these Terms, and agree to be bound by them. If you do not agree, do not use the Service.',
      'We reserve the right to modify these Terms at any time. We will notify you of material changes by sending an email to the address associated with your account. Your continued use of the Service after changes are posted constitutes your acceptance of the revised Terms.',
    ],
  },
  {
    heading: 'Description of Service',
    body: [
      'Ascentgen is a metabolic health self-tracking web application. Users log daily waking and post-meal temperature and pulse readings to generate a Generative Quotient (GQ) score that provides insight into thyroid function and metabolic patterns over time. The Service also allows users to log sleep hours, stress level, and body weight for additional context.',
      'Ascentgen is an educational self-tracking tool only. It is not a medical device, does not provide medical advice, and is not a substitute for professional medical care. See the Medical Disclaimer section below.',
    ],
  },
  {
    heading: 'Accounts and Registration',
    body: [
      'To use the Service, you must create an account. You agree to provide accurate, current, and complete information during registration and to keep your account information updated. You are responsible for maintaining the confidentiality of your password and for all activity that occurs under your account. Notify us immediately at info@ascentgen.health if you suspect unauthorized access to your account.',
      'You may not create an account if you are under 18 years of age. You may not use another person\'s account without their explicit permission.',
    ],
  },
  {
    heading: 'Subscriptions and Payments',
    body: [
      'Ascentgen offers paid subscription plans:',
    ],
    bullets: [
      'Monthly Plan: $9.99 per month',
      'Annual Plan: $69.99 per year',
    ],
    body2: [
      'Both plans include a 7-day free trial. Your chosen payment method will be charged automatically at the end of the trial period unless you cancel before the trial expires. By providing your payment information and starting a trial, you authorize us to charge your payment method according to your selected plan.',
      'Subscriptions automatically renew at the end of each billing period (monthly or annually) until cancelled. We will notify you by email before any price changes take effect.',
      'All payments are processed by Stripe, Inc. By subscribing, you also agree to Stripe\'s terms of service. We do not store your full payment card information.',
    ],
  },
  {
    heading: 'Free Trial',
    body: [
      'Your 7-day free trial begins when you complete account registration and enter your payment information. You will not be charged during the trial period. If you cancel before the trial ends, you will not be charged. If you do not cancel, your selected plan will be charged automatically on day 8.',
    ],
  },
  {
    heading: 'Cancellation and Refunds',
    body: [
      'You may cancel your subscription at any time by contacting us at info@ascentgen.health. Upon cancellation, you will retain access to the Service until the end of your current billing period. We do not provide prorated refunds for partial billing periods.',
      'We offer refunds at our discretion on a case-by-case basis. To request a refund, contact info@ascentgen.health within 7 days of a charge. Refunds, if approved, will be returned to your original payment method within 5 to 10 business days.',
      'We are working to add self-service subscription cancellation directly within the app. Until that feature is available, please contact info@ascentgen.health to cancel.',
    ],
  },
  {
    heading: 'Prohibited Activities',
    body: ['You agree not to:'],
    bullets: [
      'Use the Service for any unlawful purpose or in violation of any regulations',
      'Attempt to gain unauthorized access to any part of the Service or its related systems',
      'Interfere with or disrupt the integrity or performance of the Service',
      'Reverse engineer, decompile, or attempt to extract the source code of the Service',
      'Use the Service to advertise or offer to sell goods or services to other users',
      'Transfer or sell your account to another person',
      'Use data, content, or outputs from the Service to train, develop, or improve any artificial intelligence or machine learning models without our express written consent',
      'Submit false, misleading, or inaccurate health data with the intent to manipulate outputs',
      'Impersonate any person or entity or misrepresent your affiliation with any person or entity',
    ],
  },
  {
    heading: 'Intellectual Property',
    body: [
      'The Service and its original content, features, functionality, design, and the Generative Quotient (GQ) methodology are owned by Ascentgen and are protected by intellectual property laws. You are granted a limited, non-exclusive, non-transferable license to access and use the Service for your personal, non-commercial use only.',
      'Your health data and readings remain yours. We do not claim ownership of the data you enter into the Service. You grant us a limited license to use your data solely for the purpose of providing the Service to you.',
    ],
  },
  {
    heading: 'User Data and Privacy',
    body: [
      'Your use of the Service is also governed by our Privacy Policy, available at ascentgen.health/privacy, which is incorporated into these Terms by reference. By using the Service, you consent to the collection and use of your information as described in the Privacy Policy.',
    ],
  },
  {
    heading: 'Medical Disclaimer',
    body: [
      'THE SERVICE IS AN EDUCATIONAL SELF-TRACKING TOOL AND IS NOT A MEDICAL DEVICE. IT DOES NOT PROVIDE MEDICAL ADVICE, DIAGNOSIS, OR TREATMENT OF ANY KIND. THE GENERATIVE QUOTIENT (GQ) SCORE AND ALL RELATED OUTPUTS ARE FOR INFORMATIONAL AND EDUCATIONAL PURPOSES ONLY AND SHOULD NOT BE RELIED UPON AS A SUBSTITUTE FOR PROFESSIONAL MEDICAL JUDGMENT.',
      'NOTHING IN THE SERVICE SHOULD BE CONSTRUED AS MEDICAL ADVICE. ALWAYS CONSULT A QUALIFIED HEALTHCARE PROVIDER BEFORE MAKING ANY CHANGES TO YOUR DIET, MEDICATION, SUPPLEMENTS, OR HEALTH REGIMEN. IF YOU BELIEVE YOU ARE EXPERIENCING A MEDICAL EMERGENCY, CALL EMERGENCY SERVICES IMMEDIATELY.',
    ],
    uppercase: true,
  },
  {
    heading: 'Disclaimer of Warranties',
    body: [
      'THE SERVICE IS PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF VIRUSES OR OTHER HARMFUL COMPONENTS. WE DO NOT WARRANT THE ACCURACY OR COMPLETENESS OF ANY INFORMATION PROVIDED THROUGH THE SERVICE.',
    ],
    uppercase: true,
  },
  {
    heading: 'Limitation of Liability',
    body: [
      'TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, ASCENTGEN SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF OR INABILITY TO USE THE SERVICE. IN NO EVENT SHALL OUR TOTAL LIABILITY TO YOU EXCEED THE GREATER OF THE AMOUNT YOU PAID TO US IN THE SIX MONTHS PRECEDING THE CLAIM OR ONE HUNDRED DOLLARS ($100).',
      'SOME JURISDICTIONS DO NOT ALLOW THE EXCLUSION OR LIMITATION OF CERTAIN DAMAGES, SO THE ABOVE LIMITATIONS MAY NOT APPLY TO YOU.',
    ],
    uppercase: true,
  },
  {
    heading: 'Indemnification',
    body: [
      'You agree to defend, indemnify, and hold harmless Ascentgen and its affiliates, officers, agents, and employees from and against any claims, liabilities, damages, judgments, awards, losses, costs, expenses, or fees (including reasonable attorneys\' fees) arising out of or relating to your violation of these Terms or your use of the Service.',
    ],
  },
  {
    heading: 'Governing Law and Dispute Resolution',
    body: [
      'These Terms shall be governed by the laws of the State of California, United States, without regard to its conflict of law provisions.',
      'Any dispute arising from these Terms or your use of the Service shall first be subject to informal negotiation for a period of 30 days. If the dispute is not resolved through informal negotiation, it shall be submitted to binding arbitration in the State of California in accordance with the rules of the American Arbitration Association. We agree to pay arbitration fees if they are deemed excessive. Judgment on the arbitration award may be entered in any court of competent jurisdiction.',
      'You have 2 years from the date a cause of action arises to bring a claim against Ascentgen. Claims not brought within this period are permanently barred.',
      'Nothing in this section shall prevent either party from seeking injunctive or other equitable relief in a court of competent jurisdiction.',
    ],
  },
  {
    heading: 'Third-Party Links',
    body: [
      'The Service may contain links to third-party websites or services that are not owned or controlled by Ascentgen. We have no control over and assume no responsibility for the content, privacy policies, or practices of any third-party sites. We encourage you to review the privacy policies of any third-party sites you visit.',
    ],
  },
  {
    heading: 'Termination',
    body: [
      'We reserve the right to suspend or terminate your account and access to the Service at any time, with or without cause, with or without notice. Upon termination, your right to use the Service will immediately cease. Provisions of these Terms that by their nature should survive termination shall survive, including intellectual property provisions, disclaimers, indemnification, and limitations of liability.',
      'You may terminate your account at any time by contacting info@ascentgen.health or using the Delete Account feature in Settings.',
    ],
  },
  {
    heading: 'Entire Agreement',
    body: [
      'These Terms, together with our Privacy Policy, constitute the entire agreement between you and Ascentgen regarding the Service and supersede all prior agreements and understandings.',
    ],
  },
  {
    heading: 'Contact Us',
    body: [
      'If you have questions about these Terms, please contact us:',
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

export default function Terms() {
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
          Terms of Service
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

                {s.body2?.map((p, i) => <p key={i}>{p}</p>)}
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