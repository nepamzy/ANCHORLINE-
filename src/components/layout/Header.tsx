"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "./Logo";
import { Container } from "@/components/ui/Container";
import { InstallAppButton } from "@/components/pwa/InstallAppButton";
import { Words } from "@/components/motion/Words";
import { contactNav, navigation } from "@/content/site";
import type { Tier } from "@/lib/content";

const mobileLinks = [...navigation.slice(0, 2), { label: "Why Anchorline", href: "/why-anchorline" }, ...navigation.slice(2), { label: "Get a quote", href: contactNav.href }];

export function Header({ tiers }: { tiers: Tier[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-paper">
      <Container className="flex h-[var(--header-h)] items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center lg:flex" aria-label="Primary">
          {navigation.slice(1).map((item) => {
            const active = pathname.startsWith(item.href) || (item.href === "/about" && pathname === "/why-anchorline");
            const link = (
              <Link
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="relative flex min-h-11 items-center px-3.5 font-medium text-navy-900 after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-gold-500 after:transition-transform after:duration-500 after:ease-[var(--ease-out)] hover:after:scale-x-100 aria-[current=page]:after:scale-x-100 data-active:after:scale-x-100"
                data-active={active || undefined}
              >
                {item.label}
              </Link>
            );
            if (item.href === "/about")
              return (
                <Menu key={item.href} link={link}>
                  <MenuLink href="/why-anchorline" title="Why Anchorline" note="The problem we exist to solve" />
                </Menu>
              );
            if (item.href === "/services")
              return (
                <Menu key={item.href} link={link}>
                  {tiers.map((tier) => (
                    <MenuLink
                      key={tier.name}
                      href={`/services/${tier.name.toLowerCase()}`}
                      title={tier.name.charAt(0) + tier.name.slice(1).toLowerCase()}
                      note={tier.forWhom}
                    />
                  ))}
                </Menu>
              );
            return <div key={item.href}>{link}</div>;
          })}
          <InstallAppButton className="ml-3 inline-flex min-h-11 items-center gap-1.5 rounded-control px-3.5 text-sm font-semibold text-navy-900 ring-1 ring-navy-900/25 hover:bg-offwhite" />
        </nav>

        <button
          type="button"
          className="-mr-2 inline-flex min-h-12 min-w-12 items-center justify-center text-navy-900 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden className="relative h-4 w-7">
            <span className={`absolute left-0 h-0.5 w-full bg-current transition-transform duration-300 ${open ? "top-1/2 rotate-45" : "top-0.5"}`} />
            <span className={`absolute left-0 h-0.5 w-full bg-current transition-transform duration-300 ${open ? "top-1/2 -rotate-45" : "bottom-0.5"}`} />
          </span>
        </button>
      </Container>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Primary mobile"
          className="fixed inset-x-0 top-[var(--header-h)] bottom-0 overflow-y-auto bg-navy-900 px-5 pt-6 pb-28 text-paper lg:hidden"
        >
          <ul>
            {mobileLinks.map((item, i) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className="flow-load block py-2.5 text-[1.55rem] leading-tight font-[640] tracking-tight [font-stretch:114%] aria-[current=page]:text-gold-400"
                >
                  <Words text={item.label} from={i} />
                </Link>
              </li>
            ))}
          </ul>
          <InstallAppButton className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-control px-4 font-semibold ring-1 ring-paper/35" />
        </nav>
      )}
    </header>
  );
}

/** Opens on hover and on keyboard focus with CSS alone. */
function Menu({ link, children }: { link: ReactNode; children: ReactNode }) {
  return (
    <div className="group/menu relative">
      {link}
      <div className="invisible absolute top-full left-0 w-80 translate-y-1 opacity-0 transition-[opacity,translate,visibility] duration-200 group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100">
        <div className="bg-navy-900 p-3 text-paper shadow-xl">{children}</div>
      </div>
    </div>
  );
}

function MenuLink({ href, title, note }: { href: string; title: string; note: string }) {
  return (
    <Link href={href} className="group block px-3 py-2.5 hover:bg-navy-800">
      <span className="link-wide block text-lg font-semibold">{title}</span>
      <span className="block text-sm text-paper/70">{note}</span>
    </Link>
  );
}
