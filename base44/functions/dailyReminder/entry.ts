import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  // Allow scheduled/service calls without user auth
  const today = new Date().toISOString().split('T')[0];

  // Get all users
  const users = await base44.asServiceRole.entities.User.list();

  let sent = 0;
  let skipped = 0;

  for (const user of users) {
    // Only users who have notifications enabled
    if (!user.notifications_enabled) {
      skipped++;
      continue;
    }

    // Check if they have any readings at all
    const allReadings = await base44.asServiceRole.entities.Reading.filter({ created_by: user.email });
    if (!allReadings || allReadings.length === 0) {
      skipped++;
      continue;
    }

    // Check if they already logged today
    const todayReadings = allReadings.filter(r => r.date === today);
    if (todayReadings.length > 0) {
      skipped++;
      continue;
    }

    // Send reminder email
    const name = user.first_name || user.full_name?.split(' ')[0] || 'there';

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: user.email,
      subject: "Don't forget to log today's metrics",
      body: `Hi ${name},\n\nIt's time to log today's Waking Temperature, Post-Meal Temperature, Waking Pulse, and Post-Meal Pulse.\n\nOpen the app to add your entry:\nhttps://app.ascentgen.health/\n\nKeep the ascent going.\n\n— Ascentgen`,
    });

    sent++;
  }

  return Response.json({ success: true, sent, skipped, today });
});