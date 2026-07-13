import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import QuestionCard from "./QuestionCard";
import { PollCreator } from "./PollWidget";
import { Copy, StopCircle } from "lucide-react";
import { useState } from "react";

export default function TeacherDashboard({
  sessionId,
}: {
  sessionId: Id<"sessions">;
}) {
  const session = useQuery(api.sessions.getSession, { sessionId });
  const stats = useQuery(api.sessions.sessionStats, { sessionId });
  const questions = useQuery(api.questions.listBySession, { sessionId });
  const closeSession = useMutation(api.sessions.closeSession);
  const [copied, setCopied] = useState(false);

  if (!session) return <p className="text-slate-400">Loading session…</p>;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{session.title}</h1>
          <p className="text-sm text-slate-500">Hosted by {session.teacherName}</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              navigator.clipboard.writeText(session.joinCode);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="flex items-center gap-2 rounded-lg border border-brand-500 bg-brand-50 px-4 py-2 font-mono text-lg font-bold tracking-widest text-brand-700"
          >
            {session.joinCode}
            <Copy className="h-4 w-4" />
          </button>
          {session.isActive && (
            <button
              onClick={() => closeSession({ sessionId })}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-500 hover:border-red-400 hover:text-red-500"
            >
              <StopCircle className="h-4 w-4" /> End session
            </button>
          )}
          {copied && <span className="text-xs text-emerald-600">Copied!</span>}
        </div>
      </div>

      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Doubts raised" value={stats.totalQuestions} />
          <StatCard label="Resolved" value={stats.resolved} />
          <StatCard label="Unresolved" value={stats.unresolved} />
          <StatCard label="Total upvotes" value={stats.totalUpvotes} />
        </div>
      )}

      <div className="mb-6">
        <PollCreator sessionId={sessionId} />
      </div>

      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">
        Live doubt feed
      </h2>
      <div className="space-y-3">
        {questions?.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">
            No doubts yet — questions will appear here the instant students post them.
          </p>
        )}
        {questions?.map((q) => (
          <QuestionCard key={q._id} question={q} isTeacher />
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
      <div className="text-2xl font-bold text-brand-600">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  );
}
