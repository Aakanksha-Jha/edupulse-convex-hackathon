import { useState } from "react";
import { Id } from "../convex/_generated/dataModel";
import CreateSession from "./components/CreateSession";
import JoinSession from "./components/JoinSession";
import TeacherDashboard from "./components/TeacherDashboard";
import StudentRoom from "./components/StudentRoom";
import { Radio } from "lucide-react";

type View =
  | { mode: "landing" }
  | { mode: "teacher"; sessionId: Id<"sessions"> }
  | { mode: "student"; sessionId: Id<"sessions"> };

export default function App() {
  const [view, setView] = useState<View>({ mode: "landing" });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-6 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
            <Radio className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-slate-900">EduPulse</span>
          <span className="ml-2 hidden text-sm text-slate-400 sm:inline">
            Real-time classroom doubts, resolved live.
          </span>
          {view.mode !== "landing" && (
            <button
              onClick={() => setView({ mode: "landing" })}
              className="ml-auto text-sm font-medium text-slate-500 hover:text-brand-600"
            >
              ← Leave session
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        {view.mode === "landing" && (
          <div className="grid gap-8 md:grid-cols-2">
            <CreateSession
              onCreated={(sessionId) => setView({ mode: "teacher", sessionId })}
            />
            <JoinSession
              onJoined={(sessionId) => setView({ mode: "student", sessionId })}
            />
          </div>
        )}

        {view.mode === "teacher" && (
          <TeacherDashboard sessionId={view.sessionId} />
        )}

        {view.mode === "student" && (
          <StudentRoom sessionId={view.sessionId} />
        )}
      </main>
    </div>
  );
}
