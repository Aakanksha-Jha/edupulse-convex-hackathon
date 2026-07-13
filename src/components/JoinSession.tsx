import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Users } from "lucide-react";

export default function JoinSession({
  onJoined,
}: {
  onJoined: (sessionId: Id<"sessions">) => void;
}) {
  const [code, setCode] = useState("");
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [error, setError] = useState("");

  const session = useQuery(
    api.sessions.getByJoinCode,
    submittedCode ? { joinCode: submittedCode } : "skip"
  );

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setError("");
    setSubmittedCode(code.trim().toUpperCase());
  }

  if (submittedCode && session !== undefined) {
    if (!session) {
      if (error === "") setError("No session found with that code.");
    } else if (!session.isActive) {
      if (error === "") setError("This session has ended.");
    } else {
      onJoined(session._id);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-brand-100">
        <Users className="h-5 w-5 text-brand-600" />
      </div>
      <h2 className="text-xl font-bold text-slate-900">I'm a student</h2>
      <p className="mt-1 text-sm text-slate-500">
        Enter the 5-letter code your teacher shared to raise doubts live.
      </p>

      <div className="mt-5">
        <input
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-lg font-bold uppercase tracking-[0.3em] focus:border-brand-500 focus:outline-none"
          placeholder="ABCDE"
          maxLength={5}
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setSubmittedCode(null);
            setError("");
          }}
        />
      </div>

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

      <button
        type="submit"
        className="mt-5 w-full rounded-lg border border-brand-500 px-4 py-2.5 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
      >
        Join session
      </button>
    </form>
  );
}
