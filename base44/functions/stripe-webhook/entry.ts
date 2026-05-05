import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');

async function getUserByEmail(base44, email) {
  const users = await base44.asServiceRole.entities.User.filter({ email });
  return users?.[0] ?? null;
}

async function getUserByCustomerId(base44, customerId) {
  const users = await base44.asServiceRole.entities.User.filter({ stripe_customer_id: customerId });
  return users?.[0] ?? null;
}

async function updateUser(base44, userId, data) {
  await base44.asServiceRole.entities.User.update(userId, data);
}

async function sendCancellationEmail(user) {
  const firstName = user.first_name?.trim() || 'there';
  const text = `Hi ${firstName},

Your Ascentgen subscription has been cancelled. You'll keep full access until the end of your current billing period.

Your readings and data are still there. If you resubscribe, everything picks up where you left off.

If you cancelled because something wasn't working or you have feedback, reply to this email. We read everything.

— Ascentgen

---
Manage your account at ascentgen.health/settings.`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Ascentgen <info@ascentgen.health>',
      to: user.email,
      subject: 'Subscription cancelled.',
      text,
    }),
  });
  if (!res.ok) console.error('Resend error (cancellation):', await res.text());
  else console.log(`Cancellation email sent to ${user.email}`);
}

async function sendExpiredEmail(user) {
  const firstName = user.first_name?.trim() || 'there';
  const text = `Hi ${firstName},

Your Ascentgen trial or subscription has ended and your access has paused.

Your readings, GQ history, and trends are all still saved. Nothing is deleted.

When you're ready to continue tracking your ascent, resubscribe at ascentgen.health/subscribe.

— Ascentgen

---
Questions? Contact info@ascentgen.health.`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Ascentgen <info@ascentgen.health>',
      to: user.email,
      subject: 'Your access has ended — your data is waiting.',
      text,
    }),
  });
  if (!res.ok) console.error('Resend error (expired):', await res.text());
  else console.log(`Expired email sent to ${user.email}`);
}

async function sendWelcomeEmail(user) {
  const firstName = user.first_name?.trim() || 'there';
  const text = `Hi ${firstName},

Your 7-day free trial is active. You won't be charged until day 8.

A few things to know for day 1:

Take your waking temperature before getting up — even before checking your phone. This is your most important reading.

Count your pulse for a full 60 seconds. The in-app timer handles this.

Log sleep hours and stress level every day alongside your readings. These are what make the GQ vs Context charts meaningful over time.

Your Generative Quotient appears after 7 days of readings. The signal gets clearer every week you track.

Questions? Reply to this email or contact info@ascentgen.health.

- Ascentgen

---
You're receiving this because you subscribed at ascentgen.health. Manage your subscription in Settings.`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Ascentgen <info@ascentgen.health>',
      to: user.email,
      subject: 'Your ascent begins.',
      text,
    }),
  });
  if (!res.ok) console.error('Resend error (welcome):', await res.text());
  else console.log(`Welcome email sent to ${user.email}`);
}

Deno.serve(async (req) => {
  console.log(`[stripe-webhook] Incoming request: ${req.method} ${req.url}`);
  console.log(`[stripe-webhook] STRIPE_WEBHOOK_SECRET set: ${!!webhookSecret}`);
  console.log(`[stripe-webhook] STRIPE_SECRET_KEY set: ${!!Deno.env.get('STRIPE_SECRET_KEY')}`);

  try {
    const body = await req.text();
    const sig = req.headers.get('stripe-signature');
    console.log(`[stripe-webhook] Body length: ${body.length}, stripe-signature present: ${!!sig}`);

    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret);
      console.log(`[stripe-webhook] Event verified: ${event.type}, id: ${event.id}`);
    } catch (err) {
      console.error('[stripe-webhook] Signature verification failed:', err.message);
      return new Response(`Webhook Error: ${err.message}`, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const email = session.metadata?.user_email || session.customer_email;
        const plan = session.metadata?.plan;
        const customerId = session.customer;
        const subscriptionId = session.subscription;
        console.log(`[checkout.session.completed] email=${email}, plan=${plan}, customerId=${customerId}, subscriptionId=${subscriptionId}`);

        if (!email) {
          console.warn('[checkout.session.completed] No email found in session — skipping');
          break;
        }

        const sub = await stripe.subscriptions.retrieve(subscriptionId);
        console.log(`[checkout.session.completed] Stripe sub status: ${sub.status}`);
        const trialEnd = sub.trial_end ? new Date(sub.trial_end * 1000).toISOString().slice(0, 10) : null;
        const status = sub.status === 'trialing' ? 'trial' : 'active';

        const user = await getUserByEmail(base44, email);
        console.log(`[checkout.session.completed] User lookup by email: ${user ? user.id : 'NOT FOUND'}`);
        if (user) {
          await updateUser(base44, user.id, {
            subscription_status: status,
            subscription_plan: plan,
            stripe_customer_id: customerId,
            stripe_subscription_id: subscriptionId,
            trial_end_date: trialEnd,
          });
          console.log(`[checkout.session.completed] User ${user.id} updated to status=${status}`);
          if (status === 'trial') {
            try {
              await sendWelcomeEmail(user);
            } catch (emailErr) {
              console.error('[checkout.session.completed] Welcome email failed:', emailErr.message);
            }
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const sub = event.data.object;
        const customerId = sub.customer;
        console.log(`[customer.subscription.updated] customerId=${customerId}, sub.status=${sub.status}`);
        const user = await getUserByCustomerId(base44, customerId);
        console.log(`[customer.subscription.updated] User lookup by customerId: ${user ? user.id : 'NOT FOUND'}`);
        if (!user) break;

        let status;
        if (sub.status === 'trialing') status = 'trial';
        else if (sub.status === 'active') status = 'active';
        else if (sub.status === 'canceled') status = 'cancelled';
        else if (['past_due', 'unpaid', 'incomplete_expired'].includes(sub.status)) status = 'expired';
        else status = 'expired';

        const trialEnd = sub.trial_end ? new Date(sub.trial_end * 1000).toISOString().slice(0, 10) : null;
        const plan = sub.metadata?.plan || user.subscription_plan;

        const previousStatus = user.subscription_status;
        console.log(`[customer.subscription.updated] previousStatus=${previousStatus} → newStatus=${status}`);
        await updateUser(base44, user.id, {
          subscription_status: status,
          subscription_plan: plan,
          stripe_subscription_id: sub.id,
          trial_end_date: trialEnd,
        });
        if (status === 'cancelled' && previousStatus !== 'cancelled') {
          try { await sendCancellationEmail(user); } catch (e) { console.error('Cancellation email failed:', e.message); }
        }
        if (status === 'expired' && previousStatus !== 'expired') {
          try { await sendExpiredEmail(user); } catch (e) { console.error('Expired email failed:', e.message); }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        const customerId = sub.customer;
        console.log(`[customer.subscription.deleted] customerId=${customerId}`);
        const user = await getUserByCustomerId(base44, customerId);
        console.log(`[customer.subscription.deleted] User lookup: ${user ? user.id : 'NOT FOUND'}`);
        if (!user) break;

        await updateUser(base44, user.id, { subscription_status: 'cancelled' });
        try { await sendCancellationEmail(user); } catch (e) { console.error('Cancellation email failed:', e.message); }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        const customerId = invoice.customer;
        console.log(`[invoice.payment_failed] customerId=${customerId}`);
        const user = await getUserByCustomerId(base44, customerId);
        console.log(`[invoice.payment_failed] User lookup: ${user ? user.id : 'NOT FOUND'}`);
        if (!user) break;

        await updateUser(base44, user.id, { subscription_status: 'expired' });
        try { await sendExpiredEmail(user); } catch (e) { console.error('Expired email failed:', e.message); }
        break;
      }

      case 'invoice.paid': {
        const invoice = event.data.object;
        const customerId = invoice.customer;
        console.log(`[invoice.paid] customerId=${customerId}`);
        const user = await getUserByCustomerId(base44, customerId);
        console.log(`[invoice.paid] User lookup: ${user ? user.id : 'NOT FOUND'}`);
        if (!user) break;

        await updateUser(base44, user.id, { subscription_status: 'active' });
        console.log(`[invoice.paid] User ${user.id} updated to active`);
        break;
      }

      default:
        console.log(`[stripe-webhook] Unhandled event type: ${event.type}`);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('[stripe-webhook] Unhandled error:', error.message, error.stack);
    return Response.json({ error: error.message }, { status: 500 });
  }
});