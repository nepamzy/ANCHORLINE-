import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LogoutButton } from "./LogoutButton";
import { DashboardNav } from "./DashboardNav";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen bg-navy-50">
      <aside className="hidden w-64 shrink-0 border-r border-line bg-paper lg:flex lg:flex-col">
        <div className="flex items-center gap-2.5 px-6 py-6">
          <Image src="/assets/logo/anchorline-mark.png" alt="" width={443} height={457} className="h-8 w-auto" />
          <div>
            <p className="text-sm font-semibold text-navy-900">Anchorline</p>
            <p className="text-xs text-slate">Client dashboard</p>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto pb-6">
          <DashboardNav />
        </div>
        <div className="border-t border-line p-3">
          <Link href="/" className="block rounded-control px-3 py-2 text-sm text-slate hover:bg-navy-50 hover:text-navy-900">
            ← View website
          </Link>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-line bg-paper px-6 py-4 lg:hidden">
          <div className="flex items-center gap-2">
            <Image src="/assets/logo/anchorline-mark.png" alt="" width={443} height={457} className="h-6 w-auto" />
            <p className="font-bold text-navy-900">Anchorline Dashboard</p>
          </div>
          <LogoutButton />
        </header>
        <main className="p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
