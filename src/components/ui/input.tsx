import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink",
        "placeholder:text-ink-mute focus:outline-none focus:border-terracotta",
        "focus:ring-2 focus:ring-terracotta-soft transition",
        className,
      )}
      {...props}
    />
  );
});

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink resize-y min-h-[88px]",
        "placeholder:text-ink-mute focus:outline-none focus:border-terracotta",
        "focus:ring-2 focus:ring-terracotta-soft transition",
        className,
      )}
      {...props}
    />
  );
});

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "block text-xs font-medium text-ink-soft mb-1 tracking-wide",
        className,
      )}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("block", className)}>
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-[11px] text-ink-mute mt-1">{hint}</p>}
    </div>
  );
}

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink",
        "focus:outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta-soft transition",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});
