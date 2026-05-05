import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.email !== ADMIN_EMAIL) {
      return Response.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const [readings, waitlistRows] = await Promise.all([
      base44.asServiceRole.entities.Reading.list('-date', 5000),
      base44.asServiceRole.entities.PremiumWaitlist.list('-created_date', 1000),
    ]);

    const today = new Date();
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().slice(0, 10);

    const userMap = {};
    for (const r of readings) {
      const email = r.created_by;
      if (!email) continue;
      if (!userMap[email]) {
        userMap[email] = { email, readingCount: 0, lastDate: null };
      }
      userMap[email].readingCount++;
      if (!userMap[email].lastDate || r.date > userMap[email].lastDate) {
        userMap[email].lastDate = r.date;
      }
    }

    const uniqueUsers = Object.values(userMap);
    const totalUsers = uniqueUsers.length;
    const totalReadings = readings.length;

    const activeUsers7D = readings
      .filter(r => r.date >= sevenDaysAgoStr && r.created_by)
      .map(r => r.created_by);
    const activeUsers7DCount = new Set(activeUsers7D).size;

    const userActivity = uniqueUsers.sort((a, b) => b.readingCount - a.readingCount);

    const waitlist = waitlistRows.map(r => ({
      id: r.id,
      email: r.email,
      source: r.source ?? null,
      created_date: r.created_date,
    }));

    return Response.json({
      totalUsers,
      activeUsers7D: activeUsers7DCount,
      totalReadings,
      waitlist,
      userActivity,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});