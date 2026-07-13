import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { GraduationCap } from "lucide-react";

export default function CreateSession({
  onCreated,
}: {
  onCreated: (sessionId: Id<"sessions">) => void;
}) {
  const createSession = useMutation(api.sessions.createSession);
  const [title, setTitle] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !teacherName.trim()) return;
    setLoading(true);
    const { sessionId } = await createSession({ title, teacherName });
    setLoading(false);
    onCreated(sessionId);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-100">
        <GraduationCap className="h-5 w-5 text-brand-600" />
      </div>
      <h2 className="text-xl font-bold text-slate-900">I'm teaching</h2>
      <p className="mt-1 text-sm text-slate-500">
        Start a live session and share the join code with your class.
      </p>

      <div className="mt-5 space-y-3">
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          placeholder="Session title (e.g. Data Structures — Lecture 12)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
          placeholder="Your name"
          value={teacherName}
          onChange={(e) => setTeacherName(e.target.value)}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-5 w-full rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
      >
        {loading ? "Starting…" : "Start live session"}
      </button>
    </form>
  );
}
