import { cn } from "@/lib/utils";

/**
 * EmpowEReal text logo.
 * variant="dark"  → used on dark/navy backgrounds (white text)
 * variant="light" → used on white/light backgrounds (slate text)
 */
export function Logo({
  className,
  variant = "dark",
  size = "md",
}: {
  className?: string;
  variant?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}) {
  const top = variant === "dark" ? "text-white" : "text-slate-900";
  const eColor = variant === "dark" ? "text-white" : "text-slate-900";
  const sizeClass = { sm: "text-sm", md: "text-base", lg: "text-2xl" }[size];

  return (
    <div className={cn("font-black leading-none tracking-tight select-none", sizeClass, className)}>
      <div className={top}>EMPOW</div>
      <div>
        <span className={eColor}>E</span>
        <span className="text-green-500">REAL</span>
      </div>
    </div>
  );
}
