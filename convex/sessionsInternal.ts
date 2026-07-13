import { internalMutation } from "./_generated/server";

export const closeStaleSessions = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const active = await ctx.db
      .query("sessions")
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    for (const session of active) {
      if (session.autoCloseAt && session.autoCloseAt < now) {
        await ctx.db.patch(session._id, { isActive: false });
      }
    }
  },
});
