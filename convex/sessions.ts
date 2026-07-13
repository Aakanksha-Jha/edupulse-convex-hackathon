import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

function generateJoinCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no ambiguous chars
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// Teacher creates a new live session. Auto-closes after 3 hours by default
// via the scheduler defined in crons.ts + questions.ts cleanup mutation.
export const createSession = mutation({
  args: {
    title: v.string(),
    teacherName: v.string(),
  },
  handler: async (ctx, args) => {
    const joinCode = generateJoinCode();
    const sessionId = await ctx.db.insert("sessions", {
      title: args.title,
      teacherName: args.teacherName,
      joinCode,
      isActive: true,
      createdAt: Date.now(),
      autoCloseAt: Date.now() + 1000 * 60 * 60 * 3, // 3 hours
    });
    return { sessionId, joinCode };
  },
});

// Student (or teacher on another device) resolves a join code to a session.
export const getByJoinCode = query({
  args: { joinCode: v.string() },
  handler: async (ctx, args) => {
    const code = args.joinCode.trim().toUpperCase();
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_joinCode", (q) => q.eq("joinCode", code))
      .unique();
    return session;
  },
});

export const getSession = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.sessionId);
  },
});

export const closeSession = mutation({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.sessionId, { isActive: false });
  },
});

// Live engagement stats for the teacher dashboard — recomputed reactively
// on every question/vote change because Convex queries subscribe automatically.
export const sessionStats = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    const questions = await ctx.db
      .query("questions")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();

    const totalQuestions = questions.length;
    const resolved = questions.filter((q) => q.resolved).length;
    const totalUpvotes = questions.reduce((sum, q) => sum + q.upvotes, 0);

    return {
      totalQuestions,
      resolved,
      unresolved: totalQuestions - resolved,
      totalUpvotes,
    };
  },
});
