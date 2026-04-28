import { cn } from "@/lib/cn";

type StatusBadgeProps = {
  label: string;
  tone?: "default" | "success" | "warn" | "danger";
};

const tones: Record<NonNullable<StatusBadgeProps["tone"]>, string> = {
  default: "border-white/10 bg-white/5 text-mist",
  success: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
  warn: "border-amber-300/30 bg-amber-300/10 text-amber-100",
  danger: "border-rose-300/30 bg-rose-300/10 text-rose-100",
};

export function StatusBadge({ label, tone = "default" }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-[0.18em]",
        tones[tone],
      )}
    >
      {label}
    </span>
  );
}
