"use node";

import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Runs in a Node.js runtime (declared by "use node" above) so it can call
// an external LLM API. Triggered automatically whenever a student asks a
// question — see the scheduler.runAfter call in convex/questions.ts.
//
// If ANTHROPIC_API_KEY isn't set (e.g. during a quick demo without a key),
// this gracefully falls back to a short heuristic placeholder instead of
// failing the whole flow.
export const generateAnswer = action({
  args: {
    questionId: v.id("questions"),
    questionText: v.string(),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      await ctx.runMutation(api.questions.setAiAnswer, {
        questionId: args.questionId,
        answer:
          "AI suggestions are disabled in this deployment (no ANTHROPIC_API_KEY set). Add one in the Convex dashboard's Environment Variables to enable instant draft answers.",
        status: "ready",
      });
      return;
    }

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 300,
          system:
            "You are a helpful teaching assistant inside a live classroom app. " +
            "A student has posted a short doubt/question. Draft a concise, " +
            "friendly, accurate 2-4 sentence answer a teacher could glance at " +
            "and either send as-is or use as a starting point. Keep it simple.",
          messages: [{ role: "user", content: args.questionText }],
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error: ${response.status}`);
      }

      const data = await response.json();
      const text = (data.content ?? [])
        .filter((block: any) => block.type === "text")
        .map((block: any) => block.text)
        .join("\n")
        .trim();

      await ctx.runMutation(api.questions.setAiAnswer, {
        questionId: args.questionId,
        answer: text || "No answer generated.",
        status: "ready",
      });
    } catch (err) {
      console.error("generateAnswer failed", err);
      await ctx.runMutation(api.questions.setAiAnswer, {
        questionId: args.questionId,
        answer: undefined,
        status: "failed",
      });
    }
  },
});
