import { notFound } from "next/navigation";
import { getCustomerById, listMessagesForCustomer } from "@/lib/portal-db";
import { MessageThread } from "@/components/portal/MessageThread";
import { BenchmarkMark } from "@/components/ui/BenchmarkMark";

export default async function DashboardMessageThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await getCustomerById(id);
  if (!customer) notFound();

  const messages = await listMessagesForCustomer(id);

  return (
    <div>
      <div className="flex items-center gap-2">

        <BenchmarkMark className="h-5 w-5 shrink-0 text-gold-600" />

        <p className="text-sm font-medium text-slate">Client portal</p>

      </div>
      <h1 className="mt-2 text-2xl font-bold text-navy-900">{customer.name}</h1>
      <p className="mt-1 text-slate">{customer.email}</p>

      <div className="mt-8 max-w-2xl">
        <MessageThread
          messages={messages}
          postUrl={`/api/admin/customers/${customer.id}/messages`}
          ownSender="admin"
          placeholder="Reply…"
        />
      </div>
    </div>
  );
}
