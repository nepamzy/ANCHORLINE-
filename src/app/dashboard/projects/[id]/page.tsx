import { notFound } from "next/navigation";
import {
  getProjectById,
  getCustomerById,
  listReportsForProject,
  listDocumentsForProject,
  listInvoicesForProject,
  getProjectMetrics,
  listWorkPackages,
  listExpenditurePoints,
  listMilestones,
  listRiskItems,
  listDecisions,
} from "@/lib/portal-db";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AddReportForm } from "./AddReportForm";
import { AddDocumentForm } from "./AddDocumentForm";
import { AddInvoiceForm } from "./AddInvoiceForm";
import { InvoiceList } from "./InvoiceList";
import { InsightEditor } from "./InsightEditor";
import { BenchmarkMark } from "@/components/ui/BenchmarkMark";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default async function DashboardProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const [customer, reports, documents, invoices, metrics, workPackages, expenditurePoints, milestones, risks, decisions] =
    await Promise.all([
      getCustomerById(project.customer_id),
      listReportsForProject(project.id),
      listDocumentsForProject(project.id),
      listInvoicesForProject(project.id),
      getProjectMetrics(project.id),
      listWorkPackages(project.id),
      listExpenditurePoints(project.id),
      listMilestones(project.id),
      listRiskItems(project.id),
      listDecisions(project.id),
    ]);

  return (
    <div>
      <div className="flex items-center gap-2">

        <BenchmarkMark className="h-5 w-5 shrink-0 text-gold-600" />

        <p className="text-sm font-medium text-slate">Client portal</p>

      </div>
      <h1 className="mt-2 text-2xl font-bold text-navy-900">{project.name}</h1>
      <p className="mt-1 text-slate">
        {customer ? `${customer.name} · ${customer.email}` : "Unknown client"}
        {project.tier ? ` · ${project.tier}` : ""}
      </p>

      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <div>
          <AddReportForm projectId={project.id} />
          <div className="mt-5 rounded-card border border-line bg-paper p-5 shadow-card">
            <p className="font-semibold text-navy-900">Site-visit reports</p>
            {reports.length === 0 ? (
              <p className="mt-3 text-sm text-slate">No reports added yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {reports.map((r) => (
                  <li key={r.id} className="py-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-navy-900">{formatDate(r.visit_date)}</p>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate">{r.summary}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <AddDocumentForm projectId={project.id} />
          <div className="mt-5 rounded-card border border-line bg-paper p-5 shadow-card">
            <p className="font-semibold text-navy-900">Documents</p>
            {documents.length === 0 ? (
              <p className="mt-3 text-sm text-slate">No documents added yet.</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {documents.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <p className="font-medium text-navy-900">{d.title}</p>
                      <p className="text-xs text-slate">{formatDate(d.uploaded_at)}</p>
                    </div>
                    <a
                      href={d.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-navy-800 hover:text-navy-900"
                    >
                      View →
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <AddInvoiceForm projectId={project.id} />
        <div className="mt-5 rounded-card border border-line bg-paper p-5 shadow-card">
          <p className="font-semibold text-navy-900">Invoices</p>
          <p className="text-xs text-slate">
            Marking paid here is manual for now — no payment processor is connected yet.
          </p>
          <InvoiceList invoices={invoices} />
        </div>
      </div>

      <InsightEditor
        projectId={project.id}
        metrics={metrics}
        workPackages={workPackages}
        expenditurePoints={expenditurePoints}
        milestones={milestones}
        risks={risks}
        decisions={decisions}
      />
    </div>
  );
}
