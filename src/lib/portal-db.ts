import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { d1Query, hasD1Credentials } from "./db";

/**
 * Storage for the customer portal: real people (Anchorline's clients)
 * signing up, booking projects, and placing requests — distinct from
 * the single site-owner "client" row in auth.ts/db.ts, which is
 * Anchorline's own CMS login. Same D1-or-local-JSON duality as db.ts,
 * but relational (customers/projects/requests) instead of one row per
 * CMS section, so it gets its own small store and schema instead of
 * reusing content_sections.
 */

export type Customer = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  phone: string | null;
  created_at: string;
};

export type Project = {
  id: string;
  customer_id: string;
  name: string;
  tier: string | null;
  status: string;
  created_at: string;
};

export type PortalRequest = {
  id: string;
  customer_id: string;
  project_id: string | null;
  type: "new_project" | "service_request";
  message: string;
  status: "Pending" | "In Progress" | "Completed";
  created_at: string;
  updated_at: string;
};

export type RequestWithContext = PortalRequest & {
  customer_name: string;
  customer_email: string;
  project_name: string | null;
};

export type SiteVisitReport = {
  id: string;
  project_id: string;
  visit_date: string;
  summary: string;
  status: "On Track" | "Minor Delay" | "Attention Required";
  created_at: string;
  reference: string | null;
  uploader: string | null;
  review_status: string | null;
  photo_url: string | null;
};

export type ReportWithProject = SiteVisitReport & { project_name: string };

export type ProjectDocument = {
  id: string;
  project_id: string;
  title: string;
  file_url: string;
  uploaded_at: string;
  doc_status: string | null;
};

export type DocumentWithProject = ProjectDocument & { project_name: string };

export type Message = {
  id: string;
  customer_id: string;
  sender: "customer" | "admin";
  body: string;
  created_at: string;
};

export type Invoice = {
  id: string;
  project_id: string;
  description: string;
  amount: number;
  currency: "NGN" | "USD";
  status: "Unpaid" | "Paid";
  created_at: string;
  paid_at: string | null;
  provider: "paystack" | "stripe" | null;
  provider_reference: string | null;
};

export type InvoiceWithProject = Invoice & { project_name: string };

// --- Insight dashboard: real, admin-entered metrics behind every number
// on the client's 8-section project dashboard (Overview, Portfolio,
// Financials, Programme, Site evidence, Governance & risk, Documents &
// reports, Decisions & approvals). Percentages and deltas shown in the
// portal are always computed from these raw figures at render time,
// never re-typed — see src/app/portal/(dashboard)/projects/[id]/Insight.tsx.

export type ProjectMetrics = {
  project_id: string;
  location: string | null;
  reporting_period: string | null;
  physical_completion_pct: number;
  baseline_progress_pct: number;
  schedule_adherence_pct: number;
  approved_budget: number;
  actual_expenditure: number;
  committed_costs: number;
  forecast_final_cost: number;
  approved_variations: number;
  certified_work_value: number;
  outstanding_certified_payments: number;
  currency: "NGN" | "USD";
  updated_at: string;
};

export type WorkPackage = {
  id: string;
  project_id: string;
  name: string;
  percent_complete: number;
  order_index: number;
  created_at: string;
};

export type ExpenditurePoint = {
  id: string;
  project_id: string;
  period_label: string;
  planned_cumulative: number;
  actual_cumulative: number;
  order_index: number;
  created_at: string;
};

export type Milestone = {
  id: string;
  project_id: string;
  name: string;
  baseline_date: string;
  forecast_actual_date: string;
  status: "Achieved" | "At Risk" | "Delayed" | "Baseline";
  order_index: number;
  created_at: string;
};

export type RiskItem = {
  id: string;
  project_id: string;
  title: string;
  domain: string;
  owner: string;
  severity: "High" | "Medium" | "Low";
  status: string;
  created_at: string;
};

export type Decision = {
  id: string;
  project_id: string;
  reference: string;
  description: string;
  due_date: string;
  owner: string;
  status: "Pending" | "Completed";
  created_at: string;
};

export type PushSubscription = {
  id: string;
  customer_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  created_at: string;
};

let schemaEnsured = false;

export async function ensurePortalSchema(): Promise<void> {
  if (!hasD1Credentials() || schemaEnsured) return;
  schemaEnsured = true;

  await d1Query(`CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    phone TEXT,
    created_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    name TEXT NOT NULL,
    tier TEXT,
    status TEXT NOT NULL DEFAULT 'Active',
    created_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS requests (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    project_id TEXT,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS site_visit_reports (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    visit_date TEXT NOT NULL,
    summary TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'On Track',
    created_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS project_documents (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    file_url TEXT NOT NULL,
    uploaded_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    sender TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    description TEXT NOT NULL,
    amount REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'NGN',
    status TEXT NOT NULL DEFAULT 'Unpaid',
    created_at TEXT NOT NULL,
    paid_at TEXT
  )`);

  // Added after the invoices table first shipped — CREATE TABLE IF NOT
  // EXISTS above is a no-op against an existing table, so these two
  // columns need their own migration. ALTER TABLE ADD COLUMN isn't
  // idempotent in SQLite/D1 (errors on a column that already exists),
  // so swallow exactly that error rather than guard with a pragma
  // query on every cold start.
  await addColumnIfMissing("invoices", "provider", "TEXT");
  await addColumnIfMissing("invoices", "provider_reference", "TEXT");

  await d1Query(`CREATE TABLE IF NOT EXISTS push_subscriptions (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL,
    endpoint TEXT NOT NULL UNIQUE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`);

  await addColumnIfMissing("site_visit_reports", "reference", "TEXT");
  await addColumnIfMissing("site_visit_reports", "uploader", "TEXT");
  await addColumnIfMissing("site_visit_reports", "review_status", "TEXT");
  await addColumnIfMissing("site_visit_reports", "photo_url", "TEXT");
  await addColumnIfMissing("project_documents", "doc_status", "TEXT");

  await d1Query(`CREATE TABLE IF NOT EXISTS project_metrics (
    project_id TEXT PRIMARY KEY,
    location TEXT,
    reporting_period TEXT,
    physical_completion_pct REAL NOT NULL DEFAULT 0,
    baseline_progress_pct REAL NOT NULL DEFAULT 0,
    schedule_adherence_pct REAL NOT NULL DEFAULT 0,
    approved_budget REAL NOT NULL DEFAULT 0,
    actual_expenditure REAL NOT NULL DEFAULT 0,
    committed_costs REAL NOT NULL DEFAULT 0,
    forecast_final_cost REAL NOT NULL DEFAULT 0,
    approved_variations REAL NOT NULL DEFAULT 0,
    certified_work_value REAL NOT NULL DEFAULT 0,
    outstanding_certified_payments REAL NOT NULL DEFAULT 0,
    currency TEXT NOT NULL DEFAULT 'NGN',
    updated_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS work_packages (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    name TEXT NOT NULL,
    percent_complete REAL NOT NULL DEFAULT 0,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS expenditure_points (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    period_label TEXT NOT NULL,
    planned_cumulative REAL NOT NULL DEFAULT 0,
    actual_cumulative REAL NOT NULL DEFAULT 0,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS milestones (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    name TEXT NOT NULL,
    baseline_date TEXT NOT NULL,
    forecast_actual_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Baseline',
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS risk_items (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    domain TEXT NOT NULL,
    owner TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'Medium',
    status TEXT NOT NULL DEFAULT 'Under review',
    created_at TEXT NOT NULL
  )`);

  await d1Query(`CREATE TABLE IF NOT EXISTS decisions (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    reference TEXT NOT NULL,
    description TEXT NOT NULL,
    due_date TEXT NOT NULL,
    owner TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at TEXT NOT NULL
  )`);
}

async function addColumnIfMissing(table: string, column: string, type: string): Promise<void> {
  try {
    await d1Query(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (!message.includes("duplicate column name")) throw err;
  }
}

// --- Dev-only local JSON file store -------------------------------------

type LocalStore = {
  customers: Customer[];
  projects: Project[];
  requests: PortalRequest[];
  reports: SiteVisitReport[];
  documents: ProjectDocument[];
  messages: Message[];
  invoices: Invoice[];
  pushSubscriptions: PushSubscription[];
  projectMetrics: ProjectMetrics[];
  workPackages: WorkPackage[];
  expenditurePoints: ExpenditurePoint[];
  milestones: Milestone[];
  riskItems: RiskItem[];
  decisions: Decision[];
};

const LOCAL_FILE = path.join(process.cwd(), "data", "portal.json");

function readLocal(): LocalStore {
  try {
    const raw = fs.readFileSync(LOCAL_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      customers: parsed.customers ?? [],
      projects: parsed.projects ?? [],
      requests: parsed.requests ?? [],
      reports: parsed.reports ?? [],
      documents: parsed.documents ?? [],
      messages: parsed.messages ?? [],
      invoices: parsed.invoices ?? [],
      pushSubscriptions: parsed.pushSubscriptions ?? [],
      projectMetrics: parsed.projectMetrics ?? [],
      workPackages: parsed.workPackages ?? [],
      expenditurePoints: parsed.expenditurePoints ?? [],
      milestones: parsed.milestones ?? [],
      riskItems: parsed.riskItems ?? [],
      decisions: parsed.decisions ?? [],
    };
  } catch {
    return {
      customers: [],
      projects: [],
      requests: [],
      reports: [],
      documents: [],
      messages: [],
      invoices: [],
      pushSubscriptions: [],
      projectMetrics: [],
      workPackages: [],
      expenditurePoints: [],
      milestones: [],
      riskItems: [],
      decisions: [],
    };
  }
}

function writeLocal(store: LocalStore): void {
  try {
    fs.mkdirSync(path.dirname(LOCAL_FILE), { recursive: true });
    fs.writeFileSync(LOCAL_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Same reasoning as db.ts's writeLocalStore: this path only runs
    // without D1 credentials configured, never in production.
  }
}

function newId(): string {
  return crypto.randomUUID();
}

// --- Customers -----------------------------------------------------------

export async function createCustomer(input: {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string | null;
}): Promise<Customer> {
  const email = input.email.trim().toLowerCase();
  const existing = await getCustomerByEmail(email);
  if (existing) throw new Error("An account with this email already exists.");

  const customer: Customer = {
    id: newId(),
    name: input.name.trim(),
    email,
    password_hash: input.passwordHash,
    phone: input.phone?.trim() || null,
    created_at: new Date().toISOString(),
  };

  if (!hasD1Credentials()) {
    const store = readLocal();
    store.customers.push(customer);
    writeLocal(store);
    return customer;
  }

  await d1Query(
    `INSERT INTO customers (id, name, email, password_hash, phone, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [customer.id, customer.name, customer.email, customer.password_hash, customer.phone, customer.created_at]
  );
  return customer;
}

export async function getCustomerByEmail(email: string): Promise<Customer | null> {
  const normalized = email.trim().toLowerCase();
  if (!hasD1Credentials()) {
    return readLocal().customers.find((c) => c.email === normalized) ?? null;
  }
  const rows = await d1Query<Customer>("SELECT * FROM customers WHERE email = ?", [normalized]);
  return rows[0] ?? null;
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  if (!hasD1Credentials()) {
    return readLocal().customers.find((c) => c.id === id) ?? null;
  }
  const rows = await d1Query<Customer>("SELECT * FROM customers WHERE id = ?", [id]);
  return rows[0] ?? null;
}

export async function listCustomers(): Promise<Customer[]> {
  if (!hasD1Credentials()) {
    return [...readLocal().customers].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<Customer>("SELECT * FROM customers ORDER BY created_at DESC");
}

export async function updateCustomerProfile(
  id: string,
  input: { name: string; phone?: string | null }
): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    const customer = store.customers.find((c) => c.id === id);
    if (customer) {
      customer.name = input.name.trim();
      customer.phone = input.phone?.trim() || null;
      writeLocal(store);
    }
    return;
  }
  await d1Query("UPDATE customers SET name = ?, phone = ? WHERE id = ?", [
    input.name.trim(),
    input.phone?.trim() || null,
    id,
  ]);
}

export async function updateCustomerPassword(id: string, passwordHash: string): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    const customer = store.customers.find((c) => c.id === id);
    if (customer) {
      customer.password_hash = passwordHash;
      writeLocal(store);
    }
    return;
  }
  await d1Query("UPDATE customers SET password_hash = ? WHERE id = ?", [passwordHash, id]);
}

// --- Projects --------------------------------------------------------------

export async function createProject(input: {
  customerId: string;
  name: string;
  tier?: string | null;
}): Promise<Project> {
  const project: Project = {
    id: newId(),
    customer_id: input.customerId,
    name: input.name.trim(),
    tier: input.tier?.trim() || null,
    status: "Active",
    created_at: new Date().toISOString(),
  };

  if (!hasD1Credentials()) {
    const store = readLocal();
    store.projects.push(project);
    writeLocal(store);
    return project;
  }

  await d1Query(
    `INSERT INTO projects (id, customer_id, name, tier, status, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [project.id, project.customer_id, project.name, project.tier, project.status, project.created_at]
  );
  return project;
}

export type ProjectWithCustomer = Project & { customer_name: string; customer_email: string };

export async function listAllProjects(): Promise<ProjectWithCustomer[]> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    return store.projects
      .map((p) => {
        const customer = store.customers.find((c) => c.id === p.customer_id);
        return { ...p, customer_name: customer?.name ?? "Unknown", customer_email: customer?.email ?? "" };
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<ProjectWithCustomer>(
    `SELECT p.*, c.name AS customer_name, c.email AS customer_email
     FROM projects p JOIN customers c ON c.id = p.customer_id
     ORDER BY p.created_at DESC`
  );
}

export async function listProjectsForCustomer(customerId: string): Promise<Project[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .projects.filter((p) => p.customer_id === customerId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<Project>("SELECT * FROM projects WHERE customer_id = ? ORDER BY created_at DESC", [customerId]);
}

export async function getProjectById(id: string): Promise<Project | null> {
  if (!hasD1Credentials()) {
    return readLocal().projects.find((p) => p.id === id) ?? null;
  }
  const rows = await d1Query<Project>("SELECT * FROM projects WHERE id = ?", [id]);
  return rows[0] ?? null;
}

// --- Requests ----------------------------------------------------------

export async function createRequest(input: {
  customerId: string;
  projectId?: string | null;
  type: PortalRequest["type"];
  message: string;
}): Promise<PortalRequest> {
  const now = new Date().toISOString();
  const request: PortalRequest = {
    id: newId(),
    customer_id: input.customerId,
    project_id: input.projectId || null,
    type: input.type,
    message: input.message.trim(),
    status: "Pending",
    created_at: now,
    updated_at: now,
  };

  if (!hasD1Credentials()) {
    const store = readLocal();
    store.requests.push(request);
    writeLocal(store);
    return request;
  }

  await d1Query(
    `INSERT INTO requests (id, customer_id, project_id, type, message, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      request.id,
      request.customer_id,
      request.project_id,
      request.type,
      request.message,
      request.status,
      request.created_at,
      request.updated_at,
    ]
  );
  return request;
}

export async function listRequestsForCustomer(customerId: string): Promise<PortalRequest[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .requests.filter((r) => r.customer_id === customerId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<PortalRequest>("SELECT * FROM requests WHERE customer_id = ? ORDER BY created_at DESC", [
    customerId,
  ]);
}

export async function listAllRequests(): Promise<RequestWithContext[]> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    return store.requests
      .map((r) => {
        const customer = store.customers.find((c) => c.id === r.customer_id);
        const project = r.project_id ? store.projects.find((p) => p.id === r.project_id) : null;
        return {
          ...r,
          customer_name: customer?.name ?? "Unknown",
          customer_email: customer?.email ?? "",
          project_name: project?.name ?? null,
        };
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<RequestWithContext>(
    `SELECT r.*, c.name AS customer_name, c.email AS customer_email, p.name AS project_name
     FROM requests r
     JOIN customers c ON c.id = r.customer_id
     LEFT JOIN projects p ON p.id = r.project_id
     ORDER BY r.created_at DESC`
  );
}

export async function updateRequestStatus(id: string, status: PortalRequest["status"]): Promise<void> {
  const now = new Date().toISOString();
  if (!hasD1Credentials()) {
    const store = readLocal();
    const request = store.requests.find((r) => r.id === id);
    if (request) {
      request.status = status;
      request.updated_at = now;
      writeLocal(store);
    }
    return;
  }
  await d1Query("UPDATE requests SET status = ?, updated_at = ? WHERE id = ?", [status, now, id]);
}

export async function linkRequestToNewProject(
  requestId: string,
  input: { customerId: string; name: string; tier?: string | null }
): Promise<Project> {
  const project = await createProject(input);
  if (!hasD1Credentials()) {
    const store = readLocal();
    const request = store.requests.find((r) => r.id === requestId);
    if (request) {
      request.project_id = project.id;
      request.status = "In Progress";
      request.updated_at = new Date().toISOString();
      writeLocal(store);
    }
    return project;
  }
  await d1Query("UPDATE requests SET project_id = ?, status = 'In Progress', updated_at = ? WHERE id = ?", [
    project.id,
    new Date().toISOString(),
    requestId,
  ]);
  return project;
}

// --- Site visit reports --------------------------------------------------

export async function createSiteVisitReport(input: {
  projectId: string;
  visitDate: string;
  summary: string;
  status: SiteVisitReport["status"];
  reference?: string | null;
  uploader?: string | null;
  reviewStatus?: string | null;
  photoUrl?: string | null;
}): Promise<SiteVisitReport> {
  const report: SiteVisitReport = {
    id: newId(),
    project_id: input.projectId,
    visit_date: input.visitDate,
    summary: input.summary.trim(),
    status: input.status,
    created_at: new Date().toISOString(),
    reference: input.reference?.trim() || null,
    uploader: input.uploader?.trim() || null,
    review_status: input.reviewStatus?.trim() || "Pending review",
    photo_url: input.photoUrl || null,
  };

  if (!hasD1Credentials()) {
    const store = readLocal();
    store.reports.push(report);
    writeLocal(store);
    return report;
  }

  await d1Query(
    `INSERT INTO site_visit_reports (id, project_id, visit_date, summary, status, created_at, reference, uploader, review_status, photo_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      report.id,
      report.project_id,
      report.visit_date,
      report.summary,
      report.status,
      report.created_at,
      report.reference,
      report.uploader,
      report.review_status,
      report.photo_url,
    ]
  );
  return report;
}

export async function listReportsForProject(projectId: string): Promise<SiteVisitReport[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .reports.filter((r) => r.project_id === projectId)
      .sort((a, b) => b.visit_date.localeCompare(a.visit_date));
  }
  return d1Query<SiteVisitReport>(
    "SELECT * FROM site_visit_reports WHERE project_id = ? ORDER BY visit_date DESC",
    [projectId]
  );
}

export async function listReportsForCustomer(customerId: string): Promise<ReportWithProject[]> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    const projectIds = new Set(store.projects.filter((p) => p.customer_id === customerId).map((p) => p.id));
    return store.reports
      .filter((r) => projectIds.has(r.project_id))
      .map((r) => ({ ...r, project_name: store.projects.find((p) => p.id === r.project_id)?.name ?? "" }))
      .sort((a, b) => b.visit_date.localeCompare(a.visit_date));
  }
  return d1Query<ReportWithProject>(
    `SELECT r.*, p.name AS project_name FROM site_visit_reports r
     JOIN projects p ON p.id = r.project_id
     WHERE p.customer_id = ? ORDER BY r.visit_date DESC`,
    [customerId]
  );
}

// --- Project documents -----------------------------------------------------

export async function createDocument(input: {
  projectId: string;
  title: string;
  fileUrl: string;
  docStatus?: string | null;
}): Promise<ProjectDocument> {
  const document: ProjectDocument = {
    id: newId(),
    project_id: input.projectId,
    title: input.title.trim(),
    file_url: input.fileUrl,
    uploaded_at: new Date().toISOString(),
    doc_status: input.docStatus?.trim() || "Controlled",
  };

  if (!hasD1Credentials()) {
    const store = readLocal();
    store.documents.push(document);
    writeLocal(store);
    return document;
  }

  await d1Query(
    `INSERT INTO project_documents (id, project_id, title, file_url, uploaded_at, doc_status) VALUES (?, ?, ?, ?, ?, ?)`,
    [document.id, document.project_id, document.title, document.file_url, document.uploaded_at, document.doc_status]
  );
  return document;
}

export async function listDocumentsForProject(projectId: string): Promise<ProjectDocument[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .documents.filter((d) => d.project_id === projectId)
      .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));
  }
  return d1Query<ProjectDocument>("SELECT * FROM project_documents WHERE project_id = ? ORDER BY uploaded_at DESC", [
    projectId,
  ]);
}

export async function listDocumentsForCustomer(customerId: string): Promise<DocumentWithProject[]> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    const projectIds = new Set(store.projects.filter((p) => p.customer_id === customerId).map((p) => p.id));
    return store.documents
      .filter((d) => projectIds.has(d.project_id))
      .map((d) => ({ ...d, project_name: store.projects.find((p) => p.id === d.project_id)?.name ?? "" }))
      .sort((a, b) => b.uploaded_at.localeCompare(a.uploaded_at));
  }
  return d1Query<DocumentWithProject>(
    `SELECT d.*, p.name AS project_name FROM project_documents d
     JOIN projects p ON p.id = d.project_id
     WHERE p.customer_id = ? ORDER BY d.uploaded_at DESC`,
    [customerId]
  );
}

// --- Messages ------------------------------------------------------------

export async function createMessage(input: {
  customerId: string;
  sender: Message["sender"];
  body: string;
}): Promise<Message> {
  const message: Message = {
    id: newId(),
    customer_id: input.customerId,
    sender: input.sender,
    body: input.body.trim(),
    created_at: new Date().toISOString(),
  };

  if (!hasD1Credentials()) {
    const store = readLocal();
    store.messages.push(message);
    writeLocal(store);
    return message;
  }

  await d1Query(`INSERT INTO messages (id, customer_id, sender, body, created_at) VALUES (?, ?, ?, ?, ?)`, [
    message.id,
    message.customer_id,
    message.sender,
    message.body,
    message.created_at,
  ]);
  return message;
}

export async function listMessagesForCustomer(customerId: string): Promise<Message[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .messages.filter((m) => m.customer_id === customerId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
  }
  return d1Query<Message>("SELECT * FROM messages WHERE customer_id = ? ORDER BY created_at ASC", [customerId]);
}

export type CustomerWithLastMessage = Customer & { last_message_at: string | null; message_count: number };

export async function listCustomersWithMessageSummary(): Promise<CustomerWithLastMessage[]> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    return store.customers
      .map((c) => {
        const own = store.messages.filter((m) => m.customer_id === c.id);
        return {
          ...c,
          message_count: own.length,
          last_message_at: own.length ? own[own.length - 1].created_at : null,
        };
      })
      .sort((a, b) => (b.last_message_at ?? "").localeCompare(a.last_message_at ?? ""));
  }
  return d1Query<CustomerWithLastMessage>(
    `SELECT c.*, COUNT(m.id) AS message_count, MAX(m.created_at) AS last_message_at
     FROM customers c LEFT JOIN messages m ON m.customer_id = c.id
     GROUP BY c.id
     ORDER BY last_message_at DESC`
  );
}

// --- Invoices --------------------------------------------------------------

export async function createInvoice(input: {
  projectId: string;
  description: string;
  amount: number;
  currency: Invoice["currency"];
}): Promise<Invoice> {
  const invoice: Invoice = {
    id: newId(),
    project_id: input.projectId,
    description: input.description.trim(),
    amount: input.amount,
    currency: input.currency,
    status: "Unpaid",
    created_at: new Date().toISOString(),
    paid_at: null,
    provider: null,
    provider_reference: null,
  };

  if (!hasD1Credentials()) {
    const store = readLocal();
    store.invoices.push(invoice);
    writeLocal(store);
    return invoice;
  }

  await d1Query(
    `INSERT INTO invoices (id, project_id, description, amount, currency, status, created_at, paid_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`,
    [invoice.id, invoice.project_id, invoice.description, invoice.amount, invoice.currency, invoice.status, invoice.created_at]
  );
  return invoice;
}

export async function getInvoiceById(id: string): Promise<Invoice | null> {
  if (!hasD1Credentials()) {
    return readLocal().invoices.find((i) => i.id === id) ?? null;
  }
  const rows = await d1Query<Invoice>("SELECT * FROM invoices WHERE id = ?", [id]);
  return rows[0] ?? null;
}

export async function listInvoicesForProject(projectId: string): Promise<Invoice[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .invoices.filter((i) => i.project_id === projectId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<Invoice>("SELECT * FROM invoices WHERE project_id = ? ORDER BY created_at DESC", [projectId]);
}

export async function listInvoicesForCustomer(customerId: string): Promise<InvoiceWithProject[]> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    const projectIds = new Set(store.projects.filter((p) => p.customer_id === customerId).map((p) => p.id));
    return store.invoices
      .filter((i) => projectIds.has(i.project_id))
      .map((i) => ({ ...i, project_name: store.projects.find((p) => p.id === i.project_id)?.name ?? "" }))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<InvoiceWithProject>(
    `SELECT i.*, p.name AS project_name FROM invoices i
     JOIN projects p ON p.id = i.project_id
     WHERE p.customer_id = ? ORDER BY i.created_at DESC`,
    [customerId]
  );
}

export async function setInvoiceStatus(id: string, status: Invoice["status"]): Promise<void> {
  const paidAt = status === "Paid" ? new Date().toISOString() : null;
  if (!hasD1Credentials()) {
    const store = readLocal();
    const invoice = store.invoices.find((i) => i.id === id);
    if (invoice) {
      invoice.status = status;
      invoice.paid_at = paidAt;
      writeLocal(store);
    }
    return;
  }
  await d1Query("UPDATE invoices SET status = ?, paid_at = ? WHERE id = ?", [status, paidAt, id]);
}

/** Marks an invoice paid via a real payment processor (as opposed to the admin's manual toggle), recording which one and its transaction reference. Idempotent — safe to call more than once for the same payment (e.g. both the redirect callback and a later webhook). */
export async function markInvoicePaidByProvider(
  id: string,
  provider: NonNullable<Invoice["provider"]>,
  reference: string
): Promise<void> {
  const paidAt = new Date().toISOString();
  if (!hasD1Credentials()) {
    const store = readLocal();
    const invoice = store.invoices.find((i) => i.id === id);
    if (invoice && invoice.status !== "Paid") {
      invoice.status = "Paid";
      invoice.paid_at = paidAt;
      invoice.provider = provider;
      invoice.provider_reference = reference;
      writeLocal(store);
    }
    return;
  }
  await d1Query(
    `UPDATE invoices SET status = 'Paid', paid_at = ?, provider = ?, provider_reference = ?
     WHERE id = ? AND status != 'Paid'`,
    [paidAt, provider, reference, id]
  );
}

// --- Push subscriptions ---------------------------------------------------

/** Upserts by endpoint — re-subscribing (e.g. after clearing site data) replaces the stored keys for that endpoint instead of creating a duplicate row. */
export async function savePushSubscription(input: {
  customerId: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    const existing = store.pushSubscriptions.find((s) => s.endpoint === input.endpoint);
    if (existing) {
      existing.customer_id = input.customerId;
      existing.p256dh = input.p256dh;
      existing.auth = input.auth;
    } else {
      store.pushSubscriptions.push({
        id: newId(),
        customer_id: input.customerId,
        endpoint: input.endpoint,
        p256dh: input.p256dh,
        auth: input.auth,
        created_at: new Date().toISOString(),
      });
    }
    writeLocal(store);
    return;
  }
  await d1Query(
    `INSERT INTO push_subscriptions (id, customer_id, endpoint, p256dh, auth, created_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET customer_id = excluded.customer_id, p256dh = excluded.p256dh, auth = excluded.auth`,
    [newId(), input.customerId, input.endpoint, input.p256dh, input.auth, new Date().toISOString()]
  );
}

export async function deletePushSubscription(endpoint: string): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.pushSubscriptions = store.pushSubscriptions.filter((s) => s.endpoint !== endpoint);
    writeLocal(store);
    return;
  }
  await d1Query("DELETE FROM push_subscriptions WHERE endpoint = ?", [endpoint]);
}

export async function listPushSubscriptionsForCustomer(customerId: string): Promise<PushSubscription[]> {
  if (!hasD1Credentials()) {
    return readLocal().pushSubscriptions.filter((s) => s.customer_id === customerId);
  }
  return d1Query<PushSubscription>("SELECT * FROM push_subscriptions WHERE customer_id = ?", [customerId]);
}

// --- Project metrics (Insight dashboard) -----------------------------------

const EMPTY_METRICS: Omit<ProjectMetrics, "project_id" | "updated_at"> = {
  location: null,
  reporting_period: null,
  physical_completion_pct: 0,
  baseline_progress_pct: 0,
  schedule_adherence_pct: 0,
  approved_budget: 0,
  actual_expenditure: 0,
  committed_costs: 0,
  forecast_final_cost: 0,
  approved_variations: 0,
  certified_work_value: 0,
  outstanding_certified_payments: 0,
  currency: "NGN",
};

export async function getProjectMetrics(projectId: string): Promise<ProjectMetrics> {
  if (!hasD1Credentials()) {
    const found = readLocal().projectMetrics.find((m) => m.project_id === projectId);
    return found ?? { project_id: projectId, updated_at: new Date().toISOString(), ...EMPTY_METRICS };
  }
  const rows = await d1Query<ProjectMetrics>("SELECT * FROM project_metrics WHERE project_id = ?", [projectId]);
  return rows[0] ?? { project_id: projectId, updated_at: new Date().toISOString(), ...EMPTY_METRICS };
}

export async function upsertProjectMetrics(
  projectId: string,
  input: Omit<ProjectMetrics, "project_id" | "updated_at">
): Promise<void> {
  const updatedAt = new Date().toISOString();
  if (!hasD1Credentials()) {
    const store = readLocal();
    const idx = store.projectMetrics.findIndex((m) => m.project_id === projectId);
    const row: ProjectMetrics = { project_id: projectId, updated_at: updatedAt, ...input };
    if (idx >= 0) store.projectMetrics[idx] = row;
    else store.projectMetrics.push(row);
    writeLocal(store);
    return;
  }
  await d1Query(
    `INSERT INTO project_metrics (
       project_id, location, reporting_period, physical_completion_pct, baseline_progress_pct,
       schedule_adherence_pct, approved_budget, actual_expenditure, committed_costs, forecast_final_cost,
       approved_variations, certified_work_value, outstanding_certified_payments, currency, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(project_id) DO UPDATE SET
       location = excluded.location, reporting_period = excluded.reporting_period,
       physical_completion_pct = excluded.physical_completion_pct, baseline_progress_pct = excluded.baseline_progress_pct,
       schedule_adherence_pct = excluded.schedule_adherence_pct, approved_budget = excluded.approved_budget,
       actual_expenditure = excluded.actual_expenditure, committed_costs = excluded.committed_costs,
       forecast_final_cost = excluded.forecast_final_cost, approved_variations = excluded.approved_variations,
       certified_work_value = excluded.certified_work_value, outstanding_certified_payments = excluded.outstanding_certified_payments,
       currency = excluded.currency, updated_at = excluded.updated_at`,
    [
      projectId,
      input.location,
      input.reporting_period,
      input.physical_completion_pct,
      input.baseline_progress_pct,
      input.schedule_adherence_pct,
      input.approved_budget,
      input.actual_expenditure,
      input.committed_costs,
      input.forecast_final_cost,
      input.approved_variations,
      input.certified_work_value,
      input.outstanding_certified_payments,
      input.currency,
      updatedAt,
    ]
  );
}

// --- Work packages, expenditure points, milestones, risks, decisions ------
// Same small shape repeated five times: list-for-project, create, delete.
// Each list is admin-curated per project and shown as-is in the portal.

export async function listWorkPackages(projectId: string): Promise<WorkPackage[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .workPackages.filter((w) => w.project_id === projectId)
      .sort((a, b) => a.order_index - b.order_index);
  }
  return d1Query<WorkPackage>("SELECT * FROM work_packages WHERE project_id = ? ORDER BY order_index ASC", [
    projectId,
  ]);
}

export async function createWorkPackage(input: {
  projectId: string;
  name: string;
  percentComplete: number;
  orderIndex: number;
}): Promise<WorkPackage> {
  const row: WorkPackage = {
    id: newId(),
    project_id: input.projectId,
    name: input.name.trim(),
    percent_complete: input.percentComplete,
    order_index: input.orderIndex,
    created_at: new Date().toISOString(),
  };
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.workPackages.push(row);
    writeLocal(store);
    return row;
  }
  await d1Query(
    `INSERT INTO work_packages (id, project_id, name, percent_complete, order_index, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [row.id, row.project_id, row.name, row.percent_complete, row.order_index, row.created_at]
  );
  return row;
}

export async function deleteWorkPackage(id: string): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.workPackages = store.workPackages.filter((w) => w.id !== id);
    writeLocal(store);
    return;
  }
  await d1Query("DELETE FROM work_packages WHERE id = ?", [id]);
}

export async function listExpenditurePoints(projectId: string): Promise<ExpenditurePoint[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .expenditurePoints.filter((e) => e.project_id === projectId)
      .sort((a, b) => a.order_index - b.order_index);
  }
  return d1Query<ExpenditurePoint>(
    "SELECT * FROM expenditure_points WHERE project_id = ? ORDER BY order_index ASC",
    [projectId]
  );
}

export async function createExpenditurePoint(input: {
  projectId: string;
  periodLabel: string;
  plannedCumulative: number;
  actualCumulative: number;
  orderIndex: number;
}): Promise<ExpenditurePoint> {
  const row: ExpenditurePoint = {
    id: newId(),
    project_id: input.projectId,
    period_label: input.periodLabel.trim(),
    planned_cumulative: input.plannedCumulative,
    actual_cumulative: input.actualCumulative,
    order_index: input.orderIndex,
    created_at: new Date().toISOString(),
  };
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.expenditurePoints.push(row);
    writeLocal(store);
    return row;
  }
  await d1Query(
    `INSERT INTO expenditure_points (id, project_id, period_label, planned_cumulative, actual_cumulative, order_index, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [row.id, row.project_id, row.period_label, row.planned_cumulative, row.actual_cumulative, row.order_index, row.created_at]
  );
  return row;
}

export async function deleteExpenditurePoint(id: string): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.expenditurePoints = store.expenditurePoints.filter((e) => e.id !== id);
    writeLocal(store);
    return;
  }
  await d1Query("DELETE FROM expenditure_points WHERE id = ?", [id]);
}

export async function listMilestones(projectId: string): Promise<Milestone[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .milestones.filter((m) => m.project_id === projectId)
      .sort((a, b) => a.order_index - b.order_index);
  }
  return d1Query<Milestone>("SELECT * FROM milestones WHERE project_id = ? ORDER BY order_index ASC", [projectId]);
}

export async function createMilestone(input: {
  projectId: string;
  name: string;
  baselineDate: string;
  forecastActualDate: string;
  status: Milestone["status"];
  orderIndex: number;
}): Promise<Milestone> {
  const row: Milestone = {
    id: newId(),
    project_id: input.projectId,
    name: input.name.trim(),
    baseline_date: input.baselineDate,
    forecast_actual_date: input.forecastActualDate,
    status: input.status,
    order_index: input.orderIndex,
    created_at: new Date().toISOString(),
  };
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.milestones.push(row);
    writeLocal(store);
    return row;
  }
  await d1Query(
    `INSERT INTO milestones (id, project_id, name, baseline_date, forecast_actual_date, status, order_index, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [row.id, row.project_id, row.name, row.baseline_date, row.forecast_actual_date, row.status, row.order_index, row.created_at]
  );
  return row;
}

export async function deleteMilestone(id: string): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.milestones = store.milestones.filter((m) => m.id !== id);
    writeLocal(store);
    return;
  }
  await d1Query("DELETE FROM milestones WHERE id = ?", [id]);
}

export async function listRiskItems(projectId: string): Promise<RiskItem[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .riskItems.filter((r) => r.project_id === projectId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<RiskItem>("SELECT * FROM risk_items WHERE project_id = ? ORDER BY created_at DESC", [projectId]);
}

export async function createRiskItem(input: {
  projectId: string;
  title: string;
  domain: string;
  owner: string;
  severity: RiskItem["severity"];
  status: string;
}): Promise<RiskItem> {
  const row: RiskItem = {
    id: newId(),
    project_id: input.projectId,
    title: input.title.trim(),
    domain: input.domain.trim(),
    owner: input.owner.trim(),
    severity: input.severity,
    status: input.status.trim() || "Under review",
    created_at: new Date().toISOString(),
  };
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.riskItems.push(row);
    writeLocal(store);
    return row;
  }
  await d1Query(
    `INSERT INTO risk_items (id, project_id, title, domain, owner, severity, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [row.id, row.project_id, row.title, row.domain, row.owner, row.severity, row.status, row.created_at]
  );
  return row;
}

export async function deleteRiskItem(id: string): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.riskItems = store.riskItems.filter((r) => r.id !== id);
    writeLocal(store);
    return;
  }
  await d1Query("DELETE FROM risk_items WHERE id = ?", [id]);
}

export async function listDecisions(projectId: string): Promise<Decision[]> {
  if (!hasD1Credentials()) {
    return readLocal()
      .decisions.filter((d) => d.project_id === projectId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }
  return d1Query<Decision>("SELECT * FROM decisions WHERE project_id = ? ORDER BY created_at DESC", [projectId]);
}

export async function createDecision(input: {
  projectId: string;
  reference: string;
  description: string;
  dueDate: string;
  owner: string;
  status: Decision["status"];
}): Promise<Decision> {
  const row: Decision = {
    id: newId(),
    project_id: input.projectId,
    reference: input.reference.trim(),
    description: input.description.trim(),
    due_date: input.dueDate,
    owner: input.owner.trim(),
    status: input.status,
    created_at: new Date().toISOString(),
  };
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.decisions.push(row);
    writeLocal(store);
    return row;
  }
  await d1Query(
    `INSERT INTO decisions (id, project_id, reference, description, due_date, owner, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [row.id, row.project_id, row.reference, row.description, row.due_date, row.owner, row.status, row.created_at]
  );
  return row;
}

export async function updateDecisionStatus(id: string, status: Decision["status"]): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    const d = store.decisions.find((x) => x.id === id);
    if (d) {
      d.status = status;
      writeLocal(store);
    }
    return;
  }
  await d1Query("UPDATE decisions SET status = ? WHERE id = ?", [status, id]);
}

export async function deleteDecision(id: string): Promise<void> {
  if (!hasD1Credentials()) {
    const store = readLocal();
    store.decisions = store.decisions.filter((d) => d.id !== id);
    writeLocal(store);
    return;
  }
  await d1Query("DELETE FROM decisions WHERE id = ?", [id]);
}
