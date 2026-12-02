import { cn, getScoreColor } from "@/lib/utils";

interface ScoreGaugeProps {
  score: number;
  label: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ScoreGauge({ score, label, size = "md", className }: ScoreGaugeProps) {
  const radius = size === "sm" ? 28 : size === "lg" ? 52 : 38;
  const strokeWidth = size === "sm" ? 5 : size === "lg" ? 8 : 6;
  const cy = radius + strokeWidth;
  const svgSize = (radius + strokeWidth) * 2;
  const circumference = Math.PI * radius;
  const progress = Math.min(Math.max(score / 100, 0), 1);
  const offset = circumference * (1 - progress);

  const strokeColor = score >= 80 ? "#059669" : score >= 65 ? "#2563eb" : score >= 50 ? "#d97706" : "#dc2626";
  const fontSize = size === "sm" ? "text-base font-bold" : size === "lg" ? "text-3xl font-bold" : "text-xl font-bold";
  const labelSize = size === "sm" ? "text-[10px]" : "text-xs";
  const arc = `M ${strokeWidth} ${cy} A ${radius} ${radius} 0 0 1 ${svgSize - strokeWidth} ${cy}`;

  return (
    <div className={cn("flex flex-col items-center gap-1", className)}>
      <div className="relative" style={{ width: svgSize, height: svgSize / 2 + strokeWidth }}>
        <svg width={svgSize} height={svgSize / 2 + strokeWidth * 2} viewBox={`0 0 ${svgSize} ${svgSize / 2 + strokeWidth * 2}`} style={{ overflow: "visible" }}>
          <path d={arc} fill="none" stroke="#e5e7eb" strokeWidth={strokeWidth} strokeLinecap="round" />
          <path
            d={arc} fill="none" stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.8s ease-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-1">
          <span className={cn(fontSize, getScoreColor(score))}>{Math.round(score)}</span>
        </div>
      </div>
      <span className={cn("text-muted-foreground font-medium text-center", labelSize)}>{label}</span>
    </div>
  );
}
