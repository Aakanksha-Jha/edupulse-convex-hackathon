import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const create = mutation({
  args: {
    sessionId: v.id("sessions"),
    question: v.string(),
    options: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("polls", {
      sessionId: args.sessionId,
      question: args.question,
      options: args.options,
      isOpen: true,
      createdAt: Date.now(),
    });
  },
});

export const close = mutation({
  args: { pollId: v.id("polls") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.pollId, { isOpen: false });
  },
});

export const latestForSession = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    const polls = await ctx.db
      .query("polls")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("desc")
      .take(1);
    return polls[0] ?? null;
  },
});

export const respond = mutation({
  args: {
    pollId: v.id("polls"),
    optionIndex: v.number(),
    voterKey: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("pollResponses")
      .withIndex("by_poll_and_voter", (q) =>
        q.eq("pollId", args.pollId).eq("voterKey", args.voterKey)
      )
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, { optionIndex: args.optionIndex });
      return;
    }

    await ctx.db.insert("pollResponses", {
      pollId: args.pollId,
      optionIndex: args.optionIndex,
      voterKey: args.voterKey,
    });
  },
});

// Live vote tally — reactive, so the results bar chart updates in real time
// as students respond on their own devices.
export const results = query({
  args: { pollId: v.id("polls") },
  handler: async (ctx, args) => {
    const poll = await ctx.db.get(args.pollId);
    if (!poll) return null;

    const responses = await ctx.db
      .query("pollResponses")
      .withIndex("by_poll", (q) => q.eq("pollId", args.pollId))
      .collect();

    const counts = poll.options.map(
      (_, i) => responses.filter((r) => r.optionIndex === i).length
    );

    return { poll, counts, totalResponses: responses.length };
  },
});
