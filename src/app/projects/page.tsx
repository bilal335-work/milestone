import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, CalendarDays, FileCheck2 } from "lucide-react";
import Shell from "@/components/Shell";
import NewProjectForm from "@/components/NewProjectForm";
import MilestoneTrack from "@/components/MilestoneTrack";
import ScrollMemory from "@/components/ScrollMemory";
import { PortalSearchItem } from "@/components/PortalUI";
import {
  FernlyCard,
  FernlyEmpty,
  FernlyPageHeader,
} from "@/components/ui/fernly-shared";
import { currentUser } from "@/lib/auth";
import { isTeam, PLANS } from "@/lib/domain";
import {
  getUserOrganisation,
  visibleClients,
  visibleDeliverables,
  visibleMilestones,
  visibleProjects,
} from "@/lib/store";

export const dynamic = "force-dynamic";

const PICO_CLASSES = [
  "fy-pico-api",
  "fy-pico-flow",
  "fy-pico-dash",
  "fy-pico-speed",
  "fy-pico-qa",
  "fy-pico-new",
];

export default async function ProjectsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");

  const [org, projects, clients, deliverables, milestones] = await Promise.all([
    getUserOrganisation(user),
    visibleProjects(user),
    visibleClients(user),
    visibleDeliverables(user),
    visibleMilestones(user),
  ]);

  const clientName = (id: string) =>
    clients.find((c) => c.id === id)?.name ?? "";
  const plan = org ? PLANS[org.plan] : PLANS.free;
  const team = isTeam(user);

  return (
    <Shell user={user}>
      <FernlyPageHeader
        title="Projects"
        sub={
          team
            ? `You're on the ${plan.name} plan: ${projects.length} of ${plan.maxProjects} projects used.`
            : "Projects we're working on for you."
        }
      >
        {team && clients.length > 0 ? (
          <Link
            href="/clients"
            className="fy-ghost fy-focus inline-flex h-11 items-center justify-center rounded-full px-5 text-[14px] font-medium no-underline"
          >
            Manage clients
          </Link>
        ) : null}
      </FernlyPageHeader>

      {projects.length === 0 ? (
        <FernlyEmpty>
          No projects yet.{" "}
          {team
            ? "Create the first one below."
            : "Your studio will add your project here when work starts."}
        </FernlyEmpty>
      ) : (
        <div className="grid gap-3.5">
          {projects.map((p, index) => {
            const cName = clientName(p.clientId);
            const open = deliverables.filter(
              (d) => d.projectId === p.id && d.status !== "approved",
            ).length;
            const ms = milestones.filter((m) => m.projectId === p.id);
            const pico = PICO_CLASSES[index % PICO_CLASSES.length];
            return (
              <PortalSearchItem
                key={p.id}
                haystack={`${p.name} ${cName} ${p.summary} ${p.dueDate}`}
              >
                <FernlyCard className="transition-transform duration-200 hover:-translate-y-0.5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span
                        aria-hidden="true"
                        className={`fy-pico mt-0.5 ${pico}`}
                      />
                      <div className="min-w-0">
                        <ScrollMemory>
                          <Link
                            href={`/projects/${p.id}`}
                            className="fy-focus inline-flex items-center gap-1.5 rounded-md text-[17px] font-semibold leading-snug tracking-[-0.02em] text-foreground no-underline hover:text-[var(--fy-text)]"
                          >
                            <span className="truncate">{p.name}</span>
                            <ArrowUpRight className="h-4 w-4 flex-none text-muted-foreground" />
                          </Link>
                        </ScrollMemory>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted-foreground">
                          {cName ? (
                            <span className="font-medium text-foreground/80">
                              {cName}
                            </span>
                          ) : null}
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" />
                            Due <span className="font-mono text-[12.5px]">{p.dueDate}</span>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <FileCheck2 className="h-3.5 w-3.5" />
                            {open} open deliverable{open === 1 ? "" : "s"}
                          </span>
                        </div>
                        {p.summary ? (
                          <p className="mt-2.5 max-w-[68ch] text-[13.5px] leading-relaxed text-muted-foreground">
                            {p.summary}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-none items-center md:pt-0.5">
                      <MilestoneTrack items={ms} unit="milestones" />
                    </div>
                  </div>
                </FernlyCard>
              </PortalSearchItem>
            );
          })}
        </div>
      )}

      {team &&
        (clients.length === 0 ? (
          <FernlyCard>
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[14px] text-muted-foreground">
                Add a client first so you can link the new project to them.
              </p>
              <Link
                href="/clients"
                className="fy-primary fy-focus inline-flex h-10 flex-none items-center justify-center rounded-full px-5 text-[14px] font-medium no-underline"
              >
                Add a client
              </Link>
            </div>
          </FernlyCard>
        ) : (
          <NewProjectForm
            clients={clients.map((c) => ({ id: c.id, name: c.name }))}
          />
        ))}
    </Shell>
  );
}
