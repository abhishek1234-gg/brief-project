import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Plus, ArrowRight, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Dashboard · BriefReady" }] }),
  component: Dashboard,
});

const STATS = [
  { key: "projects", label: "Projects" },
  { key: "briefs", label: "Briefs generated" },
  { key: "gaps", label: "Open gaps" },
];

function Dashboard() {
  const queryClient = useQueryClient();
  const [confirmId, setConfirmId] = useState(null);

  const projectsQuery = useQuery({
    queryKey: ["Project", "list"],
    queryFn: () => base44.entities.Project.list({ sort: "-created_date", limit: 50 }),
  });
  const projects = projectsQuery.data?.items ?? [];

  const remove = useMutation({
    mutationFn: (id) => base44.entities.Project.delete(id),
    onSuccess: () => {
      setConfirmId(null);
      queryClient.invalidateQueries({ queryKey: ["Project"] });
    },
  });

  const counts = {
    projects: projects.length,
    briefs: projects.filter((p) => p.brief).length,
    gaps: projects.reduce((n, p) => n + (p.open_gaps ?? 0), 0),
  };
  const hasSample = projects.some((p) => p.sample);

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500">Client requests you have analysed, and the gaps still open.</p>
        </div>
        <Link to="/new" className="btn">
          <Plus className="h-4 w-4" /> New analysis
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {STATS.map((s) => (
          <div key={s.key} className="card">
            <p className="text-3xl font-bold tracking-tight">{counts[s.key]}</p>
            <p className="text-sm text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-semibold">Project history</h2>
          {hasSample && <span className="text-xs text-slate-400">Sample data included</span>}
        </div>

        {projectsQuery.isLoading && <div className="card text-sm text-slate-400">Loading projects…</div>}
        {projectsQuery.isError && (
          <div className="card text-sm text-rose-700">
            Projects could not be loaded.{" "}
            <button className="font-semibold underline" onClick={() => projectsQuery.refetch()}>
              Try again
            </button>
          </div>
        )}
        {!projectsQuery.isLoading && !projectsQuery.isError && !projects.length && (
          <div className="card">
            <p className="text-slate-500">No projects yet. Start with a client message.</p>
            <Link to="/new" className="btn mt-3">
              Analyse a client request
            </Link>
          </div>
        )}

        {projects.map((p) => (
          <div key={p.id} className="card flex items-center justify-between gap-3 transition hover:border-blue-300">
            <Link to="/projects/$projectId" params={{ projectId: p.id }} className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.name}</p>
              <p className="text-sm text-slate-500">
                {p.category} · {new Date(p.created_date).toLocaleDateString("en-GB")}
              </p>
            </Link>
            <div className="flex shrink-0 items-center gap-2">
              {p.open_gaps ? (
                <span className="rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                  {p.open_gaps} open
                </span>
              ) : null}
              {p.brief ? (
                <span className="hidden rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 sm:inline">
                  Brief
                </span>
              ) : null}
              {confirmId === p.id ? (
                <span className="flex items-center gap-1">
                  <button
                    className="rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white"
                    disabled={remove.isPending}
                    onClick={() => remove.mutate(p.id)}
                  >
                    Delete
                  </button>
                  <button className="px-1 text-xs text-slate-500" onClick={() => setConfirmId(null)}>
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  aria-label={`Delete ${p.name}`}
                  className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  onClick={() => setConfirmId(p.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <Link to="/projects/$projectId" params={{ projectId: p.id }} className="text-slate-400 hover:text-blue-600">
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}