import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";
import { getVoterKey } from "../lib/utils";
import { ArrowBigUp, CheckCircle2, Sparkles, Loader2 } from "lucide-react";

export default function QuestionCard({
  question,
  isTeacher,
}: {
  question: Doc<"questions">;
  isTeacher: boolean;
}) {
  const upvote = useMutation(api.questions.upvote);
  const resolve = useMutation(api.questions.resolve);

  return (
    <div
      className={`rounded-xl border p-4 transition ${
        question.resolved
          ? "border-slate-200 bg-slate-50 opacity-60"
          : "border-slate-200 bg-white shadow-sm"
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => upvote({ questionId: question._id, voterKey: getVoterKey() })}
          className="flex flex-col items-center rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-600 hover:border-brand-400 hover:text-brand-600"
        >
          <ArrowBigUp className="h-4 w-4" />
          <span className="text-xs font-bold">{question.upvotes}</span>
        </button>

        <div className="flex-1">
          <p className="text-sm font-medium text-slate-900">{question.text}</p>
          <p className="mt-1 text-xs text-slate-400">— {question.author}</p>

          {isTeacher && (
            <div className="mt-3 rounded-lg bg-brand-50 p-3">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                <Sparkles className="h-3.5 w-3.5" />
                AI-drafted answer
              </div>
              {question.aiStatus === "pending" && (
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Loader2 className="h-3 w-3 animate-spin" /> Drafting a suggestion…
                </div>
              )}
              {question.aiStatus === "ready" && (
                <p className="text-xs text-slate-700">{question.aiAnswer}</p>
              )}
              {question.aiStatus === "failed" && (
                <p className="text-xs text-slate-500">Couldn't generate a suggestion.</p>
              )}
            </div>
          )}
        </div>

        {isTeacher && (
          <button
            onClick={() =>
              resolve({ questionId: question._id, resolved: !question.resolved })
            }
            title={question.resolved ? "Mark unresolved" : "Mark resolved"}
            className={`rounded-full p-1.5 ${
              question.resolved
                ? "text-emerald-600"
                : "text-slate-300 hover:text-emerald-500"
            }`}
          >
            <CheckCircle2 className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
