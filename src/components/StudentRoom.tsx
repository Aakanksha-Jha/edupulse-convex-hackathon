import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import QuestionCard from "./QuestionCard";
import { PollViewer } from "./PollWidget";
import { getDisplayName, setDisplayName } from "../lib/utils";
import { Send } from "lucide-react";

export default function StudentRoom({
  sessionId,
}: {
  sessionId: Id<"sessions">;
}) {
  const session = useQuery(api.sessions.getSession, { sessionId });
  const questions = useQuery(api.questions.listBySession, { sessionId });
  const ask = useMutation(api.questions.ask);

  const [name, setName] = useState(getDisplayName());
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function handleAsk(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    setDisplayName(name);
    await ask({ sessionId, author: name || "Anonymous", text });
    setText("");
    setSending(false);
  }

  if (!session) return <p className="text-slate-400">Loading session…</p>;

  if (!session.isActive) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-lg font-semibold text-slate-700">
          This session has ended.
        </p>
        <p className="mt-1 text-sm text-slate-400">
          Thanks for participating in {session.title}.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{session.title}</h1>
        <p className="text-sm text-slate-500">Hosted by {session.teacherName}</p>
      </div>

      <div className="mb-6">
        <PollViewer sessionId={sessionId} />
      </div>

      <form
        onSubmit={handleAsk}
        className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <input
          className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          placeholder="Your name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="Type your doubt…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            type="submit"
            disabled={sending}
            className="flex items-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
          >
            <Send className="h-4 w-4" /> Ask
          </button>
        </div>
      </form>

      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">
        Class doubts — upvote what you're stuck on too
      </h2>
      <div className="space-y-3">
        {questions?.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
            No doubts yet — be the first to ask!
          </p>
        )}
        {questions?.map((q) => (
          <QuestionCard key={q._id} question={q} isTeacher={false} />
        ))}
      </div>
    </div>
  );
}
