import { createFileRoute } from "@tanstack/react-router";
import ProjectView from "@/components/project/ProjectView";

function FindingsRoute() {
  const { projectId } = Route.useParams();
  return <ProjectView projectId={projectId} tab="findings" />;
}

export const Route = createFileRoute("/_authed/projects/$projectId/")({
  head: () => ({ meta: [{ title: "Findings · BriefReady" }] }),
  component: FindingsRoute,
});