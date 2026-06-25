import Link from "next/link";
import { cn } from "@/lib/utils";
import { ageDisplay, formatDateZh } from "@/lib/date-utils";

interface BabyHeaderProps {
  token: string;
  baby: {
    id: string;
    name: string;
    nickname: string | null;
    gender: string;
    birthDate: Date;
    birthTime: string | null;
    birthWeightG: number | null;
    birthHeightCm: number | null;
    avatarUrl: string | null;
  };
  current: "overview" | "growth" | "milestones" | "diary" | "edit";
}

export function BabyHeader({ token, baby, current }: BabyHeaderProps) {
  const base = `/f/${token}/babies/${baby.id}`;
  const tabs: Array<{ key: typeof current; href: string; label: string; emoji: string }> = [
    { key: "overview",   href: base,                 label: "總覽",     emoji: "🏠" },
    { key: "growth",     href: `${base}/growth`,     label: "成長數據", emoji: "📈" },
    { key: "milestones", href: `${base}/milestones`, label: "里程碑",   emoji: "✨" },
    { key: "diary",      href: `${base}/diary`,      label: "相片日記", emoji: "📖" },
  ];

  const genderEmoji =
    baby.gender === "male" ? "👦" : baby.gender === "female" ? "👧" : "🌱";

  const birthWeightKg = baby.birthWeightG ? (baby.birthWeightG / 1000).toFixed(2) : null;

  return (
    <section className="mb-8">
      <div className="card-soft p-5 sm:p-7 flex flex-col sm:flex-row gap-6 sm:items-center">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-terracotta-tint flex items-center justify-center text-4xl shrink-0 overflow-hidden">
          {baby.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={baby.avatarUrl}
              alt={baby.name}
              className="w-full h-full object-cover"
            />
          ) : (
            genderEmoji
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="eyebrow text-[10px]">BABY · 寶寶檔案</p>
          <div className="flex flex-wrap items-baseline gap-3 mt-1">
            <h1 className="font-serif text-3xl sm:text-4xl text-ink">
              {baby.nickname || baby.name}
            </h1>
            {baby.nickname && (
              <span className="text-ink-mute text-sm">（{baby.name}）</span>
            )}
          </div>
          <p className="text-ink-soft text-sm mt-2 flex flex-wrap gap-x-3 gap-y-1">
            <span>{ageDisplay(baby.birthDate)}</span>
            <span className="text-ink-mute">·</span>
            <span>{formatDateZh(baby.birthDate)} 出生{baby.birthTime ? ` · ${baby.birthTime}` : ""}</span>
            {(birthWeightKg || baby.birthHeightCm) && (
              <>
                <span className="text-ink-mute">·</span>
                <span>
                  出生{birthWeightKg && ` ${birthWeightKg} kg`}
                  {baby.birthHeightCm && ` / ${baby.birthHeightCm} cm`}
                </span>
              </>
            )}
          </p>
        </div>
        <div className="flex sm:flex-col gap-2 sm:items-end">
          <Link
            href={`${base}/edit`}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition",
              current === "edit"
                ? "bg-terracotta-soft text-terracotta-deep"
                : "border border-line text-ink-soft hover:bg-paper-deep",
            )}
          >
            編輯資料
          </Link>
        </div>
      </div>

      <nav className="mt-4 -mx-1 sm:mx-0 flex items-center gap-1 overflow-x-auto thin-scroll pb-1">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-sm whitespace-nowrap transition",
              tab.key === current
                ? "bg-terracotta-soft text-terracotta-deep"
                : "text-ink-soft hover:bg-paper-deep",
            )}
          >
            <span aria-hidden>{tab.emoji}</span>
            {tab.label}
          </Link>
        ))}
      </nav>
    </section>
  );
}
