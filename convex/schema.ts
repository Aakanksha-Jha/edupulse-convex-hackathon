import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // A live classroom session created by a teacher
  sessions: defineTable({
    title: v.string(),
    teacherName: v.string(),
    joinCode: v.string(), // short human-friendly code students use to join
    isActive: v.boolean(),
    createdAt: v.number(),
    autoCloseAt: v.optional(v.number()), // used by the scheduled cleanup job
  }).index("by_joinCode", ["joinCode"]),

  // A doubt / question raised by a student inside a session
  questions: defineTable({
    sessionId: v.id("sessions"),
    author: v.string(), // display name, defaults to "Anonymous"
    text: v.string(),
    upvotes: v.number(),
    resolved: v.boolean(),
    aiAnswer: v.optional(v.string()),
    aiStatus: v.optional(
      v.union(v.literal("pending"), v.literal("ready"), v.literal("failed"))
    ),
    createdAt: v.number(),
  })
    .index("by_session", ["sessionId"])
    .index("by_session_and_upvotes", ["sessionId", "upvotes"]),

  // Track which student voted for which question so nobody can double-vote
  votes: defineTable({
    questionId: v.id("questions"),
    voterKey: v.string(), // anonymous per-browser id stored in localStorage
  }).index("by_question_and_voter", ["questionId", "voterKey"]),

  // Quick-fire comprehension polls the teacher can launch mid-class
  polls: defineTable({
    sessionId: v.id("sessions"),
    question: v.string(),
    options: v.array(v.string()),
    isOpen: v.boolean(),
    createdAt: v.number(),
  }).index("by_session", ["sessionId"]),

  pollResponses: defineTable({
    pollId: v.id("polls"),
    optionIndex: v.number(),
    voterKey: v.string(),
  })
    .index("by_poll", ["pollId"])
    .index("by_poll_and_voter", ["pollId", "voterKey"]),
});
