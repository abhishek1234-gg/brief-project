import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { TONE, openFindings, openGaps, confirmedCount, handledCount } from "@/lib/brief";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";

export default function ScopeTree({ project }) {
  const queryClient = useQueryClient();
  const findings = project.findings ?? [];
  const questions = openFindings(findings);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState({});
  const current = questions[Math.min(index, Math.max(questions.length - 1, 0))];

  const merge = (extra = {}) => {
    const all = { ...draft, ...extra };
    return findings.map((f) =>
      all[f.id] ? { ...f, answer: all[f.id].answer ?? "", skipped: !!all[f.id].skipped } : f,
    );
  };

  const save = useMutation({
    mutationFn: (next) =>
      base44.entities.Project.update(project.id, {
        findings: next,
        open_gaps: openGaps(next),
        confirmed_count: confirmedCount(next),
        stale: !!project.brief,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["Project"] }),
  });

  const commit = (patch) => {
    setDraft((d) => ({ ...d, ...patch }));
    save.mutate(merge(patch));
  };

  const answer = (finding, value, skipped = false) => commit({ [finding.id]: { answer: value, skipped } });

  const typed = (finding) => (draft[finding.id] ? draft[finding.id].answer ?? "" : finding.answer ?? "");

  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const handleTyping = (finding, value) => {
    setDraft((d) => ({ ...d, [finding.id]: { answer: value, skipped: false } }));
    clearTimeout(timer.current);
    timer.current = setTimeout(() => commit({ [finding.id]: { answer: value, skipped: false } }), 700);
  };

  const commitTyping = (finding) => {
    const value = typed(finding);
    if (value !== (finding.answer ?? "")) commit({ [finding.id]: { answer: value, skipped: false } });
  };

  const live = merge();
  const handled = handledCount(live);
  const total = questions.length;
  const done = total > 0 && handled >= total;

  if (!total) {
    return (
      <div className="card max-w-4xl">
        <p className="font-semibold">Nothing to clarify.</p>
        <p className="mt-1 text-sm text-slate-600">
          Every finding in this request is explicitly confirmed by the client. You can go straight to the brief.
        </p>
        <Link to="/projects/$projectId/brief" params={{ projectId: project.id }} className="btn mt-3">
          Open final brief
        </Link>
      </div>
    );
  }

  const progress = Math.round((handled / total) * 100);

  return (
    <div className="max-w-4xl space-y-4">
      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">
            Question {Math.min(index + 1, total)} of {total}
          </p>
          <p className="text-sm text-slate-500">
            {handled} of {total} handled
          </p>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {questions.map((f, i) => {
            const state = live.find((x) => x.id === f.id);
            const isDone = String(state?.answer || "").trim() || state?.skipped;
            return (
              <button
                key={f.id}
                onClick={() => setIndex(i)}
                title={f.title}
                aria-label={`Question ${i + 1}: ${f.title}`}
                className={`h-7 w-7 rounded-md border text-xs font-semibold transition ${
                  i === index
                    ? "border-blue-600 bg-blue-600 text-white"
                    : isDone
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-slate-200 bg-white text-slate-500 hover:border-slate-400"
                }`}
              >
                {isDone && i !== index ? <Check className="mx-auto h-3.5 w-3.5" /> : i + 1}
              </button>
            );
          })}
        </div>
      </div>

      {current && (
        <article key={current.id} className={`card border-l-4 ${TONE[current.status].border}`}>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold">{current.title}</h3>
            <span className={`h-fit shrink-0 rounded px-2 py-0.5 text-xs font-semibold ${TONE[current.status].badge}`}>
              {TONE[current.status].label}
            </span>
          </div>
          <p className="mt-1 text-sm">{current.description}</p>
          <p className="mt-1 text-sm text-slate-500">Why: {current.reasoning}</p>
          <p className="mt-2 text-sm">
            {current.evidence ? (
              <>
                Client wrote: <q className="bg-blue-50">{current.evidence}</q>
              </>
            ) : (
              <span className="text-slate-400">No source evidence in the message.</span>
            )}
          </p>

          <div className="mt-4 border-t border-slate-100 pt-3">
            <p className="font-medium">{current.question}</p>
            <div className="my-2 flex flex-wrap gap-2">
              {current.options.map((option) => (
                <button
                  key={option}
                  aria-pressed={typed(current) === option}
                  className={typed(current) === option ? "btn" : "btn2"}
                  onClick={() => answer(current, option)}
                >
                  {option}
                </button>
              ))}
              <button
                aria-pressed={!!(draft[current.id] ? draft[current.id].skipped : current.skipped)}
                className={(draft[current.id] ? draft[current.id].skipped : current.skipped) ? "btn" : "btn2"}
                onClick={() => answer(current, "", true)}
              >
                {(draft[current.id] ? draft[current.id].skipped : current.skipped) ? "Skipped" : "Skip"}
              </button>
            </div>
            <input
              className="field"
              aria-label="Custom answer"
              placeholder="Or write a custom answer"
              value={typed(current)}
              onChange={(e) => handleTyping(current, e.target.value)}
              onBlur={() => commitTyping(current)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitTyping(current);
              }}
            />
          </div>
        </article>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          className="btn2"
          disabled={index === 0}
          onClick={() => {
            clearTimeout(timer.current);
            if (current) commitTyping(current);
            setIndex((i) => Math.max(i - 1, 0));
          }}
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>
        <button
          className="btn2"
          disabled={index >= total - 1}
          onClick={() => {
            clearTimeout(timer.current);
            if (current) commitTyping(current);
            setIndex((i) => Math.min(i + 1, total - 1));
          }}
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
        <Link to="/projects/$projectId/brief" params={{ projectId: project.id }} className="btn">
          {done ? "All answered — open final brief" : "Generate final brief"}
        </Link>
      </div>

      {done && (
        <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">
          Every question is answered or skipped. The brief lists anything skipped as still open.
        </p>
      )}
    </div>
  );
}