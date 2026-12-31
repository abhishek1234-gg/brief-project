import { createFileRoute } from "@tanstack/react-router";
import ProjectView from "@/components/project/ProjectView";

function BriefRoute() {
  const { projectId } = Route.useParams();
  return <ProjectView projectId={projectId} tab="brief" />;
}

export const Route = createFileRoute("/_authed/projects/$projectId/brief")({
  head: () => ({ meta: [{ title: "Final brief · BriefReady" }] }),
  component: BriefRoute,
});