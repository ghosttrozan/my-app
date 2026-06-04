"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Zap,
  Users,
  Package,
  FileText,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Home" },
  { href: "/billing", icon: Zap, label: "Bill" },
  { href: "/customers", icon: Users, label: "Clients" },
  { href: "/products", icon: Package, label: "Items" },
  { href: "/invoices", icon: FileText, label: "Bills" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around border-t border-white/10 bg-zinc-950/90 px-2 py-2 backdrop-blur-xl lg:hidden">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px]",
              active ? "text-emerald-400" : "text-muted-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
            {item.label}
          </Link>
        );
      })}
      <Link
        href="/reports"
        className={cn(
          "flex flex-col items-center gap-0.5 rounded-lg px-3 py-1 text-[10px]",
          pathname.startsWith("/reports") || pathname.startsWith("/settings")
            ? "text-emerald-400"
            : "text-muted-foreground"
        )}
      >
        <MoreHorizontal className="h-5 w-5" />
        More
      </Link>
    </nav>
  );
}
