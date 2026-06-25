import { cn } from "@/lib/utils";

type PillTone =
  | "terracotta"
  | "sage"
  | "gold"
  | "sky"
  | "blush"
  | "muted";

export function Pill({
  tone = "muted",
  className,
  children,
}: {
  tone?: PillTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("pill", `pill-${tone}`, className)}>{children}</span>
  );
}
