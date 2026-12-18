import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, FileText } from "lucide-react";
import Shell from "@/components/Shell";
import StatusBadge from "@/components/StatusBadge";
import DeliverableActions from "@/components/DeliverableActions";
import { PortalSearchItem } from "@/components/PortalUI";
import {
  FernlyCard,
  FernlyEmpty,
  FernlyPageHeader,
} from "@/components/ui/fernly-shared";
import { currentUser } from "@/lib/auth";
import { allowedTransitions, isTeam } from "@/lib/domain";
import { visibleDeliverables, visibleProjects } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ApprovalsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [projects, deliverables] = await Promise.all([
    visibleProjects(user),
    visibleDeliverables(user),
  ]);
  const byId = new Map(projects.map((p) => [p.id, p]));
  const queue = deliverables.filter(
    (d) =>
      byId.has(d.projectId) && d.status !== "approved" && d.status !== "draft",
  );

  return (
    <Shell user={user}>
      <FernlyPageHeader
        title="Approvals"
        sub={
          isTeam(user)
            ? "Work that's with clients for review, and work that came back with changes requested."
            : "Work that's ready for your review. Approve it, or ask for changes and say what you'd like different."
        }
      >
        <span className="inline-flex h-10 items-center justify-center rounded-full bg-card px-4 text-[13.5px] font-semibold text-foreground shadow-[var(--fy-shadow)]">
          {queue.length} pending
        </span>
      </FernlyPageHeader>

      {queue.length === 0 ? (
        <FernlyEmpty>
          Nothing needs approval right now. Nice and quiet.
        </FernlyEmpty>
      ) : (
        <div className="grid gap-3.5">
          {queue.map((d) => {
            const project = byId.get(d.projectId)!;
            const latest = d.files[0];
            const transitions = allowedTransitions(user, project, d);
            return (
              <PortalSearchItem
                key={d.id}
                haystack={`${d.title} ${d.description} ${project.name} ${latest?.fileName ?? ""}`}
              >
                <FernlyCard className="flex flex-col gap-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-[16.5px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
                        {d.title}
                      </h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                        <Link
                          href={`/projects/${project.id}`}
                          className="fy-focus inline-flex items-center gap-1 rounded-md font-medium text-[var(--fy-text)] underline decoration-[color-mix(in_srgb,var(--fy-600)_45%,transparent)] underline-offset-[3px]"
                        >
                          {project.name}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        {latest && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 font-mono text-[12px] text-foreground">
                            <FileText className="h-3 w-3 text-muted-foreground" />
                            {latest.fileName} (v{latest.version})
                          </span>
                        )}
                      </div>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>

                  {d.description ? (
                    <p className="max-w-[70ch] text-[13.5px] leading-relaxed text-muted-foreground">
                      {d.description}
                    </p>
                  ) : null}

                  {transitions.length > 0 ? (
                    <div className="border-t border-border pt-3.5">
                      <DeliverableActions
                        deliverableId={d.id}
                        transitions={transitions}
                      />
                    </div>
                  ) : null}
                </FernlyCard>
              </PortalSearchItem>
            );
          })}
        </div>
      )}
    </Shell>
  );
}
