import Link from "next/link";
import { cn } from "@/lib/utils";
import { Pill } from "@/components/ui/pill";

interface BabyShellNavItem {
  href: string;
  label: string;
  badge?: string;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export function FamilyShell({
  familyName,
  token,
  current,
  children,
}: {
  familyName: string;
  token: string;
  current: "dashboard" | "customs" | "events" | "settings";
  children: React.ReactNode;
}) {
  const base = `/f/${token}`;
  const items: Array<NavItem & { key: typeof current }> = [
    {
      key: "dashboard",
      href: base,
      label: "首頁",
      icon: <HomeIcon />,
    },
    {
      key: "customs",
      href: `${base}/customs`,
      label: "習俗知識庫",
      icon: <BookIcon />,
    },
    {
      key: "events",
      href: `${base}/events`,
      label: "活動籌備",
      icon: <CalendarIcon />,
    },
    {
      key: "settings",
      href: `${base}/settings`,
      label: "家庭設定",
      icon: <SettingsIcon />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-paper bg-paper-grain">
      <header className="border-b border-line-soft bg-paper/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <Link href={base} className="flex items-center gap-2 group">
            <Logo className="w-7 h-7" />
            <div className="leading-tight">
              <p className="font-serif text-base text-ink">{familyName}</p>
              <p className="eyebrow text-[10px]">寶寶成長 · 家庭版</p>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {items.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm transition",
                  item.key === current
                    ? "bg-terracotta-soft text-terracotta-deep"
                    : "text-ink-soft hover:bg-paper-deep",
                )}
              >
                <span className="w-4 h-4">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            href={`${base}/settings`}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-paper-deep text-ink-soft"
            aria-label="家庭設定"
          >
            <SettingsIcon />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
          {children}
        </div>
      </main>

      {/* Mobile bottom nav — keeps long-press / older folks happy on phones */}
      <nav className="md:hidden sticky bottom-0 z-30 border-t border-line-soft bg-paper/95 backdrop-blur">
        <div className="grid grid-cols-4 max-w-md mx-auto">
          {items.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-2 text-[11px]",
                item.key === current
                  ? "text-terracotta-deep"
                  : "text-ink-soft",
              )}
            >
              <span className="w-5 h-5">{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      <footer className="hidden md:block border-t border-line-soft mt-12">
        <div className="max-w-6xl mx-auto px-6 py-4 text-[11px] text-ink-mute flex flex-wrap items-center justify-between gap-2">
          <span>寶寶成長育兒平台 · MVP</span>
          <span>
            專屬編輯連結 ·{" "}
            <code className="bg-paper-deep px-2 py-0.5 rounded text-ink-soft">
              {token.slice(0, 8)}…
            </code>{" "}
            妥善保管，可分享給家人共同編輯
          </span>
        </div>
      </footer>
    </div>
  );
}

// ============================================================
// Minimal inline icons — keeps the bundle small and matches the
// thin-line aesthetic from the design reference (no icon library).
// ============================================================

function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden
    >
      <circle cx="16" cy="16" r="14" stroke="currentColor" strokeOpacity="0.25" />
      <path
        d="M11 18c0 2.8 2.2 5 5 5s5-2.2 5-5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="12" cy="13" r="1.2" fill="currentColor" />
      <circle cx="20" cy="13" r="1.2" fill="currentColor" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M3 11l9-7 9 7" />
      <path d="M5 10v9h14v-9" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <path d="M4 19V5a2 2 0 012-2h14v16H6a2 2 0 00-2 2z" />
      <path d="M6 17h14" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 9h18M8 3v4M16 3v4" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 01-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.9.3l-.1.1A2 2 0 014.1 17l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.9l-.1-.1A2 2 0 017 4.1l.1.1a1.7 1.7 0 001.9.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.9-.3l.1-.1a2 2 0 012.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.9V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z" />
    </svg>
  );
}

// Re-exported helpers some pages may want — kept here to avoid a separate file.
export function Crumb({
  items,
}: {
  items: Array<{ label: string; href?: string; tone?: "muted" | "terracotta" }>;
}) {
  return (
    <nav className="flex flex-wrap items-center gap-1.5 text-[12px] text-ink-mute">
      {items.map((item, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          {i > 0 && <span className="text-ink-mute/60">·</span>}
          {item.href ? (
            <Link
              href={item.href}
              className="hover:text-terracotta-deep transition"
            >
              {item.label}
            </Link>
          ) : (
            <span className={item.tone === "terracotta" ? "text-terracotta-deep" : ""}>
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

// Unused, but exported so future pages can build per-baby sub-nav
// consistently without re-defining the same shape.
export type { BabyShellNavItem };

// Convenience re-export so pages can import without two import lines.
export { Pill };
