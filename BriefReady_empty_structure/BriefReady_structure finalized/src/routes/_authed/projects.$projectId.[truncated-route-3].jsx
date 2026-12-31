import { createFileRoute } from "@tanstack/react-router";
import ProjectView from "@/components/project/ProjectView";

function ScopeRoute() {
  const { projectId } = Route.useParams();
  return <ProjectView projectId={projectId} tab="scope" />;
}

export const Route = createFileRoute("/_authed/projects/$projectId/scope")({
  head: () => ({ meta: [{ title: "ScopeTree · BriefReady" }] }),
  component: ScopeRoute,
});