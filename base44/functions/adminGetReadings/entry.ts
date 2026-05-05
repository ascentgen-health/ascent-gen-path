import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const ADMIN_EMAIL = Deno.env.get('ADMIN_EMAIL');

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.email !== ADMIN_EMAIL) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const readings = await base44.asServiceRole.entities.Reading.list('-date', 2000);
    return Response.json({ readings });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});