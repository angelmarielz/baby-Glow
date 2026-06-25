"use client";

import { useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

export function ShareLinkBox({ path }: { path: string }) {
  // SSR-safe read of window.location.origin: server snapshot is "", client
  // snapshot is the real origin. React 19 handles the hydration correctly
  // without flashing a mismatch warning.
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => "",
  );
  const fullUrl = origin ? `${origin}${path}` : path;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const el = document.getElementById("share-link-text") as
        | HTMLInputElement
        | null;
      el?.select();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          id="share-link-text"
          readOnly
          value={fullUrl}
          className="flex-1 rounded-lg border border-line bg-paper-deep px-3 py-2 text-xs font-mono text-ink-soft break-all focus:outline-none focus:border-terracotta"
        />
        <button
          type="button"
          onClick={copy}
          className="shrink-0 inline-flex items-center justify-center px-3 py-2 rounded-lg text-xs font-medium transition btn-primary"
        >
          {copied ? "已複製 ✓" : "複製連結"}
        </button>
      </div>
    </div>
  );
}
