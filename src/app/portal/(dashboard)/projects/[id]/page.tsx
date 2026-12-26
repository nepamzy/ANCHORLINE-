import { notFound } from "next/navigation";
import { getCustomerSession } from "@/lib/portal-auth";
import {
  getProjectById,
  listReportsForProject,
  listDocumentsForProject,
  listProjectsForCustomer,
  getProjectMetrics,
  listWorkPackages,
  listExpenditurePoints,
  listMilestones,
  listRiskItems,
  listDecisions,
} from "@/lib/portal-db";
import { InsightDashboard, type PortfolioRow } from "@/components/portal/InsightDashboard";

export default async function PortalProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getCustomerSession();
  if (!session) return null;

  const { id } = await params;
  const project = await getProjectById(id);
  if (!project || project.customer_id !== session.customerId) notFound();

  const [reports, documents, metrics, workPackages, expenditurePoints, milestones, risks, decisions, customerProjects] =
    await Promise.all([
      listReportsForProject(project.id),
      listDocumentsForProject(project.id),
      getProjectMetrics(project.id),
      listWorkPackages(project.id),
      listExpenditurePoints(project.id),
      listMilestones(project.id),
      listRiskItems(project.id),
      listDecisions(project.id),
      listProjectsForCustomer(session.customerId),
    ]);

  const portfolio: PortfolioRow[] = await Promise.all(
    customerProjects.map(async (p) => {
      const m = p.id === project.id ? metrics : await getProjectMetrics(p.id);
      const utilizationPct = m.approved_budget > 0 ? (m.actual_expenditure / m.approved_budget) * 100 : 0;
      return {
        id: p.id,
        name: p.name,
        location: m.location,
        progressPct: m.physical_completion_pct,
        utilizationPct,
        status: p.status,
      };
    })
  );

  return (
    <InsightDashboard
      project={project}
      metrics={metrics}
      workPackages={workPackages}
      expenditurePoints={expenditurePoints}
      milestones={milestones}
      risks={risks}
      decisions={decisions}
      reports={reports}
      documents={documents}
      portfolio={portfolio}
    />
  );
}
