import { cn, getRiskColor } from "@/lib/utils";

interface RiskBadgeProps {
  level: "bajo" | "moderado" | "alto";
  label: string;
  className?: string;
}

const LABELS = { bajo: "Bajo", moderado: "Moderado", alto: "Alto" };

export function RiskBadge({ level, label, className }: RiskBadgeProps) {
  return (
    <div className={cn("flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0", className)}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full border", getRiskColor(level))}>
        {LABELS[level]}
      </span>
    </div>
  );
}
