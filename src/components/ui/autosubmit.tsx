"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Submits the parent form when the value changes. Useful for select-as-toggle
 * patterns (e.g. guest attendance status) without needing a save button.
 */
export const AutosubmitSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(function AutosubmitSelect({ onChange, className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      onChange={(e) => {
        onChange?.(e);
        e.currentTarget.form?.requestSubmit();
      }}
      className={cn(
        "text-xs bg-paper-deep rounded-full px-2.5 py-1 border-none focus:outline-none cursor-pointer",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});

/**
 * Submits the parent form on blur. Used for inline number / text fields where
 * the user types a value and tabs away — saves immediately without extra clicks.
 */
export const AutosubmitOnBlurInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function AutosubmitOnBlurInput({ onBlur, className, ...props }, ref) {
  return (
    <input
      ref={ref}
      onBlur={(e) => {
        onBlur?.(e);
        // Only submit if the value actually changed
        e.currentTarget.form?.requestSubmit();
      }}
      className={cn(
        "w-24 rounded-md border border-line bg-white px-2 py-1 text-xs text-right",
        className,
      )}
      {...props}
    />
  );
});
