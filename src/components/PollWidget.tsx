import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { getVoterKey } from "../lib/utils";
import { BarChart3, X } from "lucide-react";

export function PollCreator({ sessionId }: { sessionId: Id<"sessions"> }) {
  const create = useMutation(api.polls.create);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  async function handleCreate() {
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || cleanOptions.length < 2) return;
    await create({ sessionId, question, options: cleanOptions });
    setOpen(false);
    setQuestion("");
    setOptions(["", ""]);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-brand-400 hover:text-brand-600"
      >
        <BarChart3 className="h-3.5 w-3.5" /> Launch quick poll
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-bold text-slate-900">New poll</span>
        <button onClick={() => setOpen(false)}>
          <X className="h-4 w-4 text-slate-400" />
        </button>
      </div>
      <input
        className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        placeholder="Did that make sense?"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />
      {options.map((opt, i) => (
        <input
          key={i}
          className="mb-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          placeholder={`Option ${i + 1}`}
          value={opt}
          onChange={(e) => {
            const next = [...options];
            next[i] = e.target.value;
            setOptions(next);
          }}
        />
      ))}
      <div className="flex gap-2">
        <button
          onClick={() => setOptions([...options, ""])}
          className="text-xs font-semibold text-brand-600"
        >
          + Add option
        </button>
        <button
          onClick={handleCreate}
          className="ml-auto rounded-lg bg-brand-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
        >
          Launch
        </button>
      </div>
    </div>
  );
}

export function PollViewer({ sessionId }: { sessionId: Id<"sessions"> }) {
  const poll = useQuery(api.polls.latestForSession, { sessionId });
  const results = useQuery(
    api.polls.results,
    poll ? { pollId: poll._id } : "skip"
  );
  const respond = useMutation(api.polls.respond);

  if (!poll || !poll.isOpen || !results) return null;

  const maxCount = Math.max(1, ...results.counts);

  return (
    <div className="rounded-xl border border-brand-200 bg-brand-50 p-4">
      <p className="text-sm font-bold text-slate-900">{poll.question}</p>
      <div className="mt-3 space-y-2">
        {poll.options.map((opt, i) => (
          <button
            key={i}
            onClick={() =>
              respond({ pollId: poll._id, optionIndex: i, voterKey: getVoterKey() })
            }
            className="block w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm hover:border-brand-400"
          >
            <div className="flex items-center justify-between">
              <span>{opt}</span>
              <span className="text-xs text-slate-400">{results.counts[i]}</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-500 transition-all"
                style={{ width: `${(results.counts[i] / maxCount) * 100}%` }}
              />
            </div>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {results.totalResponses} response{results.totalResponses === 1 ? "" : "s"} so far
      </p>
    </div>
  );
}
