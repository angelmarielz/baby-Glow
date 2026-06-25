import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTWD(cents: number): string {
  const dollars = Math.round(cents / 100);
  return `NT$ ${dollars.toLocaleString("zh-TW")}`;
}

export function dollarsToCents(input: string | number | null | undefined): number {
  if (input === null || input === undefined || input === "") return 0;
  const n = typeof input === "string" ? Number(input.replace(/,/g, "")) : input;
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}
