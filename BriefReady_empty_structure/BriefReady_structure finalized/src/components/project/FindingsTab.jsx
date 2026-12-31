import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { TONE } from "@/lib/brief";

export default function FindingsTab({ project }) {
  const [filter, setFilter] = useState("all");
  const findings = project.findings ?? [];
  const counts = {
    green: findings.filter((f) => f.status === "green").length,
    yellow: findings.filter((f) => f.status === "yellow").length,
    red: findings.filter((f) => f.status === "red").length,
  };
  const shown = filter === "all" ? findings : findings.filter((f) => f.status === filter);

  return (
    <div className="max-w-4xl space-y-4">
      <p className="text-slate-600">{project.summary}</p>

      <details className="card text-sm">
        <summary className="cursor-pointer font-semibold">Original client message</summary>
        <p className="mt-2 whitespace-pre-wrap text-slate-600">{project.client_message}</p>
      </details>

      <div className="flex flex-wrap gap-2">
        <button
          aria-pressed={filter === "all"}
          onClick={() => setFilter("all")}
          className={`rounded-full border border-slate-300 bg-white px-3 py-1 text-sm ${filter === "all" ? "ring-2 ring-blue-500" : ""}`}
        >
          All {findings.length}
        </button>
        {["green", "yellow", "red"].map((key) => (
          <button
            key={key}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={`rounded-full px-3 py-1 text-sm ${TONE[key].badge} ${filter === key ? "ring-2 ring-blue-500" : ""}`}
          >
            {TONE[key].label} {counts[key]}
          </button>
        ))}
      </div>

      {shown.map((f) => (
        <article key={f.id} className={`card border-l-4 ${TONE[f.status].border}`}>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold">{f.title}</h3>
            <span className={`h-fit shrink-0 rounded px-2 py-0.5 text-xs font-semibold ${TONE[f.status].badge}`}>
              {TONE[f.status].label}
            </span>
          </div>
          <p className="mt-1 text-sm">{f.description}</p>
          <p className="mt-1 text-sm text-slate-500">Why: {f.reasoning}</p>
          <p className="mt-2 text-sm">
            {f.evidence ? (
              <>
                Client wrote: <q className="bg-blue-50">{f.evidence}</q>
              </>
            ) : (
              <span className="text-slate-400">No source evidence in the message.</span>
            )}
          </p>
          {String(f.answer || "").trim() && (
            <p className="mt-2 rounded bg-emerald-50 px-2 py-1 text-sm text-emerald-900">Your answer: {f.answer}</p>
          )}
          {f.skipped && <p className="mt-2 text-sm text-slate-400">Question skipped.</p>}
        </article>
      ))}

      <div className="flex flex-wrap gap-3 pt-2">
        <Link to="/projects/$projectId/scope" params={{ projectId: project.id }} className="btn">
          Answer clarification questions
        </Link>
        <Link to="/projects/$projectId/brief" params={{ projectId: project.id }} className="btn2">
          Final brief
        </Link>
      </div>
    </div>
  );
}