import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { generateBrief } from "@/lib/server-fns";
import { BRIEF_SECTIONS } from "@/lib/brief";
import { exportPdf } from "@/lib/brief-pdf";
import { Loader2, Download } from "lucide-react";

export default function BriefTab({ project }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(project.brief ?? null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDraft(project.brief ?? null);
    setDirty(false);
  }, [project.updated_date]);

  const generate = useMutation({
    mutationFn: async () => {
      const findings = project.findings ?? [];
      const facts = findings
        .filter((f) => f.status === "green" || String(f.answer || "").trim())
        .map((f) => ({ title: f.title, evidence: f.evidence || "", answer: f.answer || "" }));
      const unresolved = findings
        .filter((f) => f.status !== "green" && !String(f.answer || "").trim() && !f.skipped)
        .map((f) => f.question || f.title);
      const brief = await generateBrief({
        data: {
          name: project.name,
          category: project.category,
          message: project.client_message,
          facts,
          unresolved,
        },
      });
      await base44.entities.Project.update(project.id, { brief, status: "Brief ready", stale: false });
      return brief;
    },
    onSuccess: (brief) => {
      setDraft(brief);
      setDirty(false);
      setError("");
      queryClient.invalidateQueries({ queryKey: ["Project"] });
    },
    onError: (e) => setError(e?.message || "The brief could not be generated. Please try again."),
  });

  const save = useMutation({
    mutationFn: () => base44.entities.Project.update(project.id, { brief: draft, stale: false }),
    onSuccess: () => {
      setDirty(false);
      queryClient.invalidateQueries({ queryKey: ["Project"] });
    },
  });

  const edit = (key, value, isList) => {
    setDraft({ ...draft, [key]: isList ? value.split("\n") : value });
    setDirty(true);
  };

  if (!draft) {
    return (
      <div className="card max-w-4xl">
        <p className="mb-2 font-semibold">No brief yet.</p>
        <p className="text-sm text-slate-600">
          Answer what you can in ScopeTree first; skipped items are listed as unanswered questions rather than
          requirements.
        </p>
        {error && <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
        <div className="mt-3 flex flex-wrap gap-3">
          <button className="btn" disabled={generate.isPending} onClick={() => generate.mutate()}>
            {generate.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {generate.isPending ? "Writing brief…" : "Generate final brief"}
          </button>
          <Link to="/projects/$projectId/scope" params={{ projectId: project.id }} className="btn2">
            Open ScopeTree
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card max-w-4xl space-y-4">
      {project.stale && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Answers changed since this brief was written. Regenerate it from ScopeTree to bring it up to date.
        </p>
      )}
      {error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}

      {BRIEF_SECTIONS.map(([key, title]) => {
        const value = draft[key];
        const isList = Array.isArray(value);
        const text = isList ? value.join("\n") : value || "";
        return (
          <label key={key} className="block font-semibold">
            {title}
            <textarea
              className="field"
              rows={Math.min(10, Math.max(2, text.split("\n").length + Math.floor(text.length / 90)))}
              value={text}
              onChange={(e) => edit(key, e.target.value, isList)}
            />
          </label>
        );
      })}

      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={!dirty || save.isPending} onClick={() => save.mutate()}>
          {save.isPending ? "Saving…" : dirty ? "Save edits" : "Saved"}
        </button>
        <button className="btn2" onClick={() => exportPdf(project, draft)}>
          <Download className="h-4 w-4" /> Download PDF
        </button>
        <button className="btn2" disabled={generate.isPending} onClick={() => generate.mutate()}>
          {generate.isPending ? "Regenerating…" : "Regenerate brief (replaces edits)"}
        </button>
      </div>
    </div>
  );
}