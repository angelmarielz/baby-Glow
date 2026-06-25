import Link from "next/link";
import { requireFamily } from "@/lib/family";
import { FamilyShell } from "@/components/family/shell";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { CUSTOMS_KB } from "@/lib/customs-kb";
import {
  allCustomDates,
  daysUntil,
  formatDateZh,
  humanizeCountdown,
} from "@/lib/date-utils";

interface PageProps {
  params: Promise<{ token: string }>;
}

export const metadata = { title: "習俗知識庫" };

export default async function CustomsIndexPage({ params }: PageProps) {
  const { token } = await params;
  const family = await requireFamily(token);

  return (
    <FamilyShell familyName={family.name} token={token} current="customs">
      <header className="mb-8">
        <p className="eyebrow">CUSTOMS · 習俗知識庫</p>
        <h1 className="font-serif text-3xl sm:text-4xl mt-2">
          華人育兒傳統習俗
        </h1>
        <p className="text-ink-soft text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
          內建從報喜、滿月、百日、收涎到周歲、抓週的習俗說明。
          各地區、各家族的細節不盡相同，內容以「參考」為主 —
          每個家庭都可以挑選最適合自己的做法。
        </p>
      </header>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {CUSTOMS_KB.map((custom) => {
          // 顯示每個寶寶最近一次的此習俗日期
          const babyLines = family.babies.map((b) => {
            const allDates = allCustomDates(b.birthDate);
            const d = allDates.find((x) => x.slug === custom.slug);
            if (!d) return null;
            return {
              babyName: b.nickname || b.name,
              date: d.date,
              daysAway: daysUntil(d.date),
            };
          }).filter(Boolean) as Array<{ babyName: string; date: Date; daysAway: number }>;

          return (
            <Link
              key={custom.slug}
              href={`/f/${token}/customs/${custom.slug}`}
              className="card-soft p-5 group hover:shadow-lg transition flex flex-col"
            >
              <div className="flex items-start justify-between gap-3 mb-2">
                <h2 className="font-serif text-xl text-ink group-hover:text-terracotta-deep">
                  {custom.title}
                </h2>
                <Pill tone={custom.tone}>{custom.whenLabel}</Pill>
              </div>
              <p className="text-sm text-ink-soft leading-relaxed flex-1">
                {custom.oneLiner}
              </p>
              {babyLines.length > 0 && (
                <div className="mt-4 pt-3 border-t border-line-soft space-y-1">
                  {babyLines.map((line, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-ink-soft">
                        {line.babyName} · {formatDateZh(line.date)}
                      </span>
                      <span className="text-ink-mute">
                        {humanizeCountdown(line.daysAway)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Link>
          );
        })}
      </div>

      <Card className="mt-10 bg-paper-warm">
        <p className="eyebrow text-[10px]">NOTES · 小提醒</p>
        <h3 className="font-serif text-lg mt-1 mb-2">關於這份知識庫</h3>
        <ul className="text-sm text-ink-soft space-y-1.5 leading-relaxed">
          <li>· 內容根據臺灣常見做法整理，並非絕對標準。</li>
          <li>· 「現代簡化版」是給想要簡化的家庭參考，傳統與否都很好。</li>
          <li>· 日期一律用國曆推算；如需農曆對照，目前需手動換算（後續會新增）。</li>
          <li>· 每個習俗都可直接「建立活動」，把建議清單帶入待辦。</li>
        </ul>
      </Card>
    </FamilyShell>
  );
}
