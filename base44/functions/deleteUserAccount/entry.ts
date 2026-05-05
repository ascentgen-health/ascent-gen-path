import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Delete all readings for this user
    try {
      const userReadings = await base44.asServiceRole.entities.Reading.filter({
        created_by: user.email
      }, '', 1000);

      for (const reading of userReadings) {
        await base44.asServiceRole.entities.Reading.delete(reading.id);
      }
    } catch (error) {
      console.error('Error deleting readings:', error);
      // Continue even if reading deletion fails
    }

    // Delete the user account
    try {
      await base44.asServiceRole.entities.User.delete(user.id);
    } catch (error) {
      console.error('Error deleting user:', error);
      return Response.json({ error: 'Failed to delete account' }, { status: 500 });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Unexpected error in deleteUserAccount:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});