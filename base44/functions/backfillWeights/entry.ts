// backfillWeights v2
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const WEIGHTS = {
  "2026-03-09": 225.4, "2026-03-12": 222.0, "2026-03-13": 221.2,
  "2026-03-14": 222.4, "2026-03-15": 224.6, "2026-03-16": 220.6,
  "2026-03-17": 220.6, "2026-03-18": 222.2, "2026-03-19": 219.2,
  "2026-03-20": 218.4, "2026-03-21": 221.4, "2026-03-22": 222.0,
  "2026-03-23": 219.4, "2026-03-24": 218.2, "2026-03-25": 218.4,
  "2026-03-26": 217.8, "2026-03-27": 220.4, "2026-03-28": 219.6,
  "2026-03-29": 217.4, "2026-03-30": 219.2, "2026-03-31": 219.2,
  "2026-04-01": 218.4, "2026-04-02": 215.4, "2026-04-03": 216.0,
  "2026-04-04": 217.0, "2026-04-05": 216.8, "2026-04-06": 219.2,
  "2026-04-07": 219.4, "2026-04-08": 218.0, "2026-04-09": 217.4,
  "2026-04-10": 219.0, "2026-04-12": 215.0, "2026-04-14": 217.2,
  "2026-04-15": 217.2, "2026-04-16": 220.4, "2026-04-17": 217.8,
  "2026-04-18": 217.8, "2026-04-19": 217.8, "2026-04-20": 220.0,
  "2026-04-21": 217.6, "2026-04-22": 217.4, "2026-04-23": 218.6,
  "2026-04-24": 216.6, "2026-04-25": 212.8, "2026-04-26": 215.4,
  "2026-04-27": 216.4, "2026-04-30": 216.8, "2026-05-04": 221.8,
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Fetch all readings for the target user via service role
    const readings = await base44.asServiceRole.entities.Reading.filter(
      { created_by: 'bendcwilliamson@me.com' },
      '-date',
      500
    );

    let matched = 0;
    let updated = 0;

    for (const reading of readings) {
      if (WEIGHTS[reading.date] !== undefined) {
        matched++;
        await base44.asServiceRole.entities.Reading.update(reading.id, { weight: WEIGHTS[reading.date] });
        updated++;
        console.log(`Updated ${reading.date} → ${WEIGHTS[reading.date]} lbs`);
      }
    }

    return Response.json({ matched, updated, total_readings_fetched: readings.length });
  } catch (error) {
    console.error('Error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});