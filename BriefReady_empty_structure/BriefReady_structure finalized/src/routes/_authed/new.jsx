import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { analyseRequest } from "@/lib/server-fns";
import { CATEGORIES, SAMPLE_REQUEST, openGaps, confirmedCount } from "@/lib/brief";
import { Loader2, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authed/new")({
  head: () => ({ meta: [{ title: "New analysis · BriefReady" }] }),
  component: NewAnalysis,
});

function NewAnalysis() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0], message: "" });
  const [error, setError] = useState("");
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });
  const ready = form.name.trim() && form.message.trim().length >= 20;

  const analyse = useMutation({
    mutationFn: async (input) => {
      const analysis = await analyseRequest({ data: input });
      return base44.entities.Project.create({
        name: input.name,
        category: input.category,
        client_message: input.message,
        summary: analysis.summary,
        findings: analysis.findings,
        open_gaps: openGaps(analysis.findings),
        confirmed_count: confirmedCount(analysis.findings),
        status: "Analysed",
        stale: false,
      });
    },
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ["Project"] });
      navigate({ to: "/projects/$projectId", params: { projectId: project.id } });
    },
    onError: (e) => setError(e?.message || "The analysis failed. Please try again."),
  });

  const submit = () => {
    setError("");
    analyse.mutate({ name: form.name.trim(), category: form.category, message: form.message.trim() });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New analysis</h1>
        <p className="text-sm text-slate-500">
          Paste the client request exactly as they sent it. Nothing is treated as a requirement unless they wrote it.
        </p>
      </div>

      <div className="card space-y-4 text-sm font-medium">
        <label className="block">
          Project name
          <input {...bind("name")} className="field" maxLength={120} placeholder="Bakery website" />
        </label>
        <label className="block">
          Project category
          <select {...bind("category")} className="field">
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          Original client message
          <textarea
            {...bind("message")}
            className="field"
            rows={9}
            maxLength={12000}
            placeholder="Paste the client's message (at least 20 characters)"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-normal text-rose-800">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button className="btn" disabled={!ready || analyse.isPending} onClick={submit}>
            {analyse.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {analyse.isPending ? "Analysing…" : "Analyse requirements"}
          </button>
          <button
            className="btn2"
            disabled={analyse.isPending}
            onClick={() =>
              setForm({ name: "Bakery website", category: "Website", message: SAMPLE_REQUEST })
            }
          >
            Use sample request
          </button>
        </div>
        {analyse.isPending && (
          <p className="text-sm font-normal text-slate-500">
            Reading the request and checking it against what a project like this needs. This takes a few seconds.
          </p>
        )}
      </div>

      <div className="card text-sm text-slate-600">
        <p className="font-semibold text-navy">What you get</p>
        <ul className="mt-2 space-y-1">
          <li>Confirmed, unclear and missing requirements, each with the client's own words as evidence.</li>
          <li>Clarification questions you can send before quoting.</li>
          <li>An editable project brief you can download as a PDF.</li>
        </ul>
        <Link to="/" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-600">
          Back to dashboard <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}