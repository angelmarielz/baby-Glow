import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "card-soft text-center py-10 px-6 flex flex-col items-center gap-3",
        className,
      )}
    >
      {icon && <div className="text-3xl opacity-70">{icon}</div>}
      <div>
        <p className="font-serif text-lg text-ink">{title}</p>
        {description && (
          <p className="text-ink-soft text-sm mt-1 max-w-md mx-auto leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
