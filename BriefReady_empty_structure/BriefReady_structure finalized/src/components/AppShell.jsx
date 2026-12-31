import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { LayoutDashboard, Plus, LogOut } from "lucide-react";

export const Logo = () => (
  <span className="text-xl font-bold tracking-tight">
    Brief<span className="text-blue-500">Ready</span>
  </span>
);

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/new", label: "New analysis", icon: Plus },
];

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const recent = useQuery({
    queryKey: ["Project", "recent"],
    queryFn: () => base44.entities.Project.list({ sort: "-created_date", limit: 6 }),
  });
  const projects = recent.data?.items ?? [];

  return (
    <div className="min-h-screen bg-slate-50 text-navy md:flex">
      <aside className="bg-navy p-5 text-white md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 md:overflow-y-auto">
        <Link to="/" className="inline-block">
          <Logo />
        </Link>
        <nav className="mt-4 flex gap-2 md:flex-col">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                path === to ? "bg-blue-600 text-white" : "text-slate-200 hover:bg-white/10"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-6 hidden text-sm text-slate-300 md:block">
          <p className="mb-2">Recent projects</p>
          {projects.map((p) => (
            <Link
              key={p.id}
              to="/projects/$projectId"
              params={{ projectId: p.id }}
              className="block w-full truncate py-1 text-left hover:text-white"
            >
              {p.name}
            </Link>
          ))}
          {!projects.length && <p className="text-slate-400">None yet</p>}
        </div>
        <div className="mt-6 border-t border-white/10 pt-4 text-xs text-slate-400 md:absolute md:bottom-5 md:left-5 md:right-5">
          <p className="truncate">{user?.email}</p>
          <button onClick={() => logout()} className="mt-2 inline-flex items-center gap-1.5 text-slate-300 hover:text-white">
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-5 pb-16 md:p-10">{children}</main>
    </div>
  );
}