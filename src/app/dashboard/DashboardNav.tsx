"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navGroups: { label: string; items: { href: string; label: string }[] }[] = [
  {
    label: "Overview",
    items: [{ href: "/dashboard", label: "Manage" }],
  },
  {
    label: "Clients & work",
    items: [
      { href: "/dashboard/analytics", label: "Analytics" },
      { href: "/dashboard/customers", label: "Customers" },
      { href: "/dashboard/projects", label: "Projects" },
      { href: "/dashboard/requests", label: "Requests" },
      { href: "/dashboard/messages", label: "Messages" },
    ],
  },
  {
    label: "Website content",
    items: [
      { href: "/dashboard/home", label: "Home page" },
      { href: "/dashboard/about", label: "About" },
      { href: "/dashboard/services", label: "Services" },
      { href: "/dashboard/how-it-works", label: "How it works" },
      { href: "/dashboard/coverage-area", label: "Coverage area" },
      { href: "/dashboard/faq", label: "FAQ" },
      { href: "/dashboard/testimonials", label: "Testimonials" },
      { href: "/dashboard/sample-report", label: "Sample report" },
      { href: "/dashboard/media", label: "Images / media" },
      { href: "/dashboard/contact", label: "Contact information" },
      { href: "/dashboard/seo", label: "SEO" },
    ],
  },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-5 px-3" aria-label="Dashboard">
      {navGroups.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-xs font-semibold text-slate/70">{group.label}</p>
          <div className="mt-1 flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-control px-3 py-2 text-sm font-medium transition-colors ${
                    active ? "bg-navy-900 text-white" : "text-slate hover:bg-navy-50 hover:text-navy-900"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
