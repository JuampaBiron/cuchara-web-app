"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { BarChart3, PieChart, TrendingUp, Building2 } from "lucide-react";

const dashboardLinks = [
  {
    href: "/dashboard",
    label: "Resumen",
    icon: BarChart3,
    exact: true,
  },
  {
    href: "/dashboard/colocaciones",
    label: "Colocaciones",
    icon: PieChart,
  },
  {
    href: "/dashboard/evolucion",
    label: "Evolución",
    icon: TrendingUp,
  },
  {
    href: "/dashboard/bancos",
    label: "Por Banco",
    icon: Building2,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Sub-navigation */}
      <div className="border-b bg-background">
        <div className="container mx-auto px-4">
          <nav className="flex gap-1 overflow-x-auto py-2">
            {dashboardLinks.map((link) => {
              const isActive = link.exact
                ? pathname === link.href
                : pathname.startsWith(link.href);
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      {children}
    </div>
  );
}
