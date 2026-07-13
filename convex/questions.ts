import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Live, sorted feed of doubts for a session — most-upvoted first.
// Because this is a Convex query, every client subscribed to it re-renders
// instantly whenever anyone anywhere upvotes or posts a new question.
export const listBySession = query({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    const questions = await ctx.db
      .query("questions")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();

    return questions.sort((a, b) => {
      if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
      return b.upvotes - a.upvotes || b.createdAt - a.createdAt;
    });
  },
});

export const ask = mutation({
  args: {
    sessionId: v.id("sessions"),
    author: v.string(),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const session = await ctx.db.get(args.sessionId);
    if (!session || !session.isActive) {
      throw new Error("This session is closed.");
    }

    const questionId = await ctx.db.insert("questions", {
      sessionId: args.sessionId,
      author: args.author || "Anonymous",
      text: args.text,
      upvotes: 0,
      resolved: false,
      aiStatus: "pending",
      createdAt: Date.now(),
    });

    // Fire an AI action in the background to draft an instant answer
    // suggestion for the teacher. Actions can call third-party APIs;
    // mutations cannot, so we hand off via the scheduler.
    await ctx.scheduler.runAfter(0, api.ai.generateAnswer, {
      questionId,
      questionText: args.text,
    });

    return questionId;
  },
});

export const upvote = mutation({
  args: { questionId: v.id("questions"), voterKey: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("votes")
      .withIndex("by_question_and_voter", (q) =>
        q.eq("questionId", args.questionId).eq("voterKey", args.voterKey)
      )
      .unique();

    if (existing) {
      // toggle off (un-vote)
      await ctx.db.delete(existing._id);
      const question = await ctx.db.get(args.questionId);
      if (question) {
        await ctx.db.patch(args.questionId, {
          upvotes: Math.max(0, question.upvotes - 1),
        });
      }
      return { voted: false };
    }

    await ctx.db.insert("votes", {
      questionId: args.questionId,
      voterKey: args.voterKey,
    });
    const question = await ctx.db.get(args.questionId);
    if (question) {
      await ctx.db.patch(args.questionId, { upvotes: question.upvotes + 1 });
    }
    return { voted: true };
  },
});

export const resolve = mutation({
  args: { questionId: v.id("questions"), resolved: v.boolean() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.questionId, { resolved: args.resolved });
  },
});

// Internal helper used by the AI action to write its result back.
export const setAiAnswer = mutation({
  args: {
    questionId: v.id("questions"),
    answer: v.optional(v.string()),
    status: v.union(v.literal("ready"), v.literal("failed")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.questionId, {
      aiAnswer: args.answer,
      aiStatus: args.status,
    });
  },
});

// Used by the nightly cron to delete stale, closed-out sessions' questions.
export const deleteForSession = mutation({
  args: { sessionId: v.id("sessions") },
  handler: async (ctx, args) => {
    const questions = await ctx.db
      .query("questions")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .collect();
    for (const q of questions) {
      await ctx.db.delete(q._id);
    }
  },
});
