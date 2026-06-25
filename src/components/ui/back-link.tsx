import Link from "next/link";
import { cn } from "@/lib/utils";

export function BackLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-1 text-xs text-ink-soft hover:text-terracotta-deep transition",
        className,
      )}
    >
      <span aria-hidden>←</span>
      <span>{children}</span>
    </Link>
  );
}
