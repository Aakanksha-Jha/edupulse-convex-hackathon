# EduPulse — Real-Time Classroom Engagement & AI Doubt Resolution

Built for the **Convex** hackathon theme.

Students silently drown in doubts during lecture — asking out loud feels risky,
and by the time a doubt finally gets asked, the class has moved on. EduPulse
gives every student an anonymous, always-open channel to raise a doubt, see
who else is stuck on the same thing, and get an instant AI-drafted answer the
teacher can glance at — all updating live, with zero refresh button, because
Convex queries are reactive by default.

## Features

- **Live doubt board** — students post questions, upvote the ones they share, top doubts float to the top for everyone in real time.
- **AI-drafted answers** — a Convex `action` calls an LLM the moment a doubt is posted, so the teacher sees a suggested answer before they even open the question.
- **Instant comprehension polls** — teacher launches a one-tap poll, results stream in live as a bar chart.
- **Teacher dashboard** — live engagement stats (doubts raised, resolved, upvotes) recomputed automatically on every change.
- **Zero-login, zero-friction** — join with a 5-letter code, ask anonymously, no signup.
- **Auto-closing sessions** — a Convex cron job closes sessions after class ends, no manual cleanup.

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React + TypeScript + Vite + Tailwind CSS |
| Backend | **Convex** (database, queries, mutations, actions, scheduler, cron) |
| AI | Anthropic API called from a Convex `action` |
| Icons | lucide-react |

## Why Convex

- **Reactive queries** replace manual polling/websocket plumbing — the doubt
  feed, poll results, and live stats update instantly on every client with
  plain `useQuery` hooks.
- **`ctx.scheduler.runAfter`** hands off the AI answer generation to a
  background `action` the moment a question is inserted, so the mutation
  that creates it stays fast.
- **Cron jobs** (`convex/crons.ts`) auto-close stale sessions — no external
  job runner required.
- **Indexes** (`by_session`, `by_joinCode`, `by_question_and_voter`, …) keep
  every query fast without hand-rolled caching.

## Getting started

```bash
npm install
npx convex dev      # follow prompts to create/link a Convex deployment
```

In a second terminal:

```bash
npm run dev:frontend
```

Or run both together:

```bash
npm run dev
```

Copy `.env.local.example` to `.env.local` — `npx convex dev` fills in
`CONVEX_DEPLOYMENT` and `VITE_CONVEX_URL` automatically. To enable AI-drafted
answers, add your `ANTHROPIC_API_KEY` as an environment variable in the
Convex dashboard (Settings → Environment Variables) — without it, EduPulse
still works fully, it just skips the AI suggestion.

## Project structure

```
convex/
  schema.ts             # database tables & indexes
  sessions.ts            # create/join/close sessions, live stats
  questions.ts           # ask, upvote, resolve, AI hand-off
  polls.ts                # live comprehension polls
  ai.ts                   # Convex action calling the LLM
  crons.ts / sessionsInternal.ts   # scheduled auto-close
src/
  App.tsx                 # view router (landing / teacher / student)
  components/              # CreateSession, JoinSession, TeacherDashboard,
                            # StudentRoom, QuestionCard, PollWidget
```

## Demo flow

1. Teacher opens the app → "Start live session" → gets a 5-letter join code.
2. Students open the app on their phones → enter the code → land in the room.
3. Students type doubts anonymously; matching doubts get upvoted instead of
   duplicated.
4. Teacher's dashboard shows the doubt feed sorted by upvotes, with an
   AI-drafted answer ready under each one, plus live engagement stats.
5. Teacher launches a quick poll ("Did that make sense?") — results stream
   in as a live bar chart.
