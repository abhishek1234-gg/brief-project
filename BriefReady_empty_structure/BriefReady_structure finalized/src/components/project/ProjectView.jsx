import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import FindingsTab from "@/components/project/FindingsTab";
import ScopeTree from "@/components/project/ScopeTree";
import BriefTab from "@/components/project/BriefTab";

const TABS = [
  { key: "findings", label: "Findings", to: "/projects/$projectId" },
  { key: "scope", label: "ScopeTree", to: "/projects/$projectId/scope" },
  { key: "brief", label: "Final brief", to: "/projects/$projectId/brief" },
];

export default function ProjectView({ projectId, tab }) {
  const query = useQuery({
    queryKey: ["Project", projectId],
    queryFn: () => base44.entities.Project.get(projectId),
  });

  if (query.isLoading) {
    return <div className="card max-w-4xl text-sm text-slate-400">Loading project…</div>;
  }
  if (query.isError) {
    return (
      <div className="card max-w-4xl text-sm text-rose-700">
        This project could not be loaded.{" "}
        <button className="font-semibold underline" onClick={() => query.refetch()}>
          Try again
        </button>
      </div>
    );
  }

  const project = query.data;

  return (
    <div className="space-y-5">
      <div className="max-w-4xl">
        <Link to="/" className="text-sm text-slate-500 hover:text-blue-600">
          ← Dashboard
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">{project.category}</span>
          {project.status === "Brief ready" && (
            <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800">Brief ready</span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            to={t.to}
            params={{ projectId }}
            className={tab === t.key ? "btn" : "btn2"}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tab === "findings" && <FindingsTab project={project} />}
      {tab === "scope" && <ScopeTree project={project} />}
      {tab === "brief" && <BriefTab project={project} />}
    </div>
  );
}