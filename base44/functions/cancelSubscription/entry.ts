import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@14.21.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const subscriptionId = user.stripe_subscription_id;
    if (!subscriptionId) {
      return Response.json({ error: 'No active subscription found.' }, { status: 400 });
    }

    await stripe.subscriptions.cancel(subscriptionId);

    await base44.asServiceRole.entities.User.update(user.id, {
      subscription_status: 'cancelled',
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error('[cancelSubscription] Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});