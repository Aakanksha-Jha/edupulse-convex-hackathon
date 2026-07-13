import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Every hour, close any session that's past its auto-close time.
// Demonstrates Convex's built-in scheduler / cron support — no external
// job queue (e.g. cron server, SQS) needed.
crons.interval(
  "auto-close stale sessions",
  { hours: 1 },
  internal.sessionsInternal.closeStaleSessions
);

export default crons;
