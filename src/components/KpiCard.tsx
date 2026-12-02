import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: ReactNode;
  trend?: { value: string; positive: boolean };
  accent?: "blue" | "emerald" | "gold" | "navy";
  className?: string;
}

export function KpiCard({ title, value, subtitle, icon, trend, accent = "blue", className }: KpiCardProps) {
  const accentMap = {
    blue: "from-blue-600 to-blue-700",
    emerald: "from-emerald-600 to-emerald-700",
    gold: "from-amber-500 to-amber-600",
    navy: "from-slate-700 to-slate-800",
  };

  return (
    <div className={cn("bg-white rounded-xl border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all duration-200", className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-1.5 text-2xl font-bold text-foreground tracking-tight">{value}</p>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          {trend && (
            <div className={cn(
              "mt-2 inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full",
              trend.positive ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"
            )}>
              <span>{trend.positive ? "▲" : "▼"}</span>
              {trend.value}
            </div>
          )}
        </div>
        {icon && (
          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0 bg-gradient-to-br", accentMap[accent])}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
