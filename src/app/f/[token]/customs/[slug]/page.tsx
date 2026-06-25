import Link from "next/link";
import { notFound } from "next/navigation";
import { requireFamily } from "@/lib/family";
import { FamilyShell } from "@/components/family/shell";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { LinkButton } from "@/components/ui/button";
import { BackLink } from "@/components/ui/back-link";
import {
  CUSTOMS_KB,
  ZHUA_ZHOU_PRESETS,
  findCustom,
} from "@/lib/customs-kb";
import {
  allCustomDates,
  daysUntil,
  formatDateZh,
  humanizeCountdown,
} from "@/lib/date-utils";

interface PageProps {
  params: Promise<{ token: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const custom = findCustom(slug);
  return { title: custom ? `${custom.title} · 習俗知識庫` : "習俗" };
}

export default async function CustomDetailPage({ params }: PageProps) {
  const { token, slug } = await params;
  const family = await requireFamily(token);
  const custom = findCustom(slug);
  if (!custom) notFound();

  const babyLines = family.babies
    .map((baby) => {
      const dates = allCustomDates(baby.birthDate);
      const d = dates.find((x) => x.slug === custom.slug);
      if (!d) return null;
      return {
        babyId: baby.id,
        babyName: baby.nickname || baby.name,
        date: d.date,
        daysAway: daysUntil(d.date),
      };
    })
    .filter(Boolean) as Array<{
    babyId: string;
    babyName: string;
    date: Date;
    daysAway: number;
  }>;

  return (
    <FamilyShell familyName={family.name} token={token} current="customs">
      <BackLink href={`/f/${token}/customs`}>習俗知識庫</BackLink>

      <header className="mt-4 mb-8">
        <div className="flex items-baseline gap-3 mb-3">
          <Pill tone={custom.tone}>{custom.whenLabel}</Pill>
        </div>
        <h1 className="font-serif text-4xl sm:text-5xl text-ink">
          {custom.title}
        </h1>
        <span className="ornament" />
        <p className="text-ink-soft text-base sm:text-lg mt-3 max-w-2xl leading-relaxed">
          {custom.oneLiner}
        </p>
      </header>

      {/* 每個寶寶的這個日期 + CTA */}
      {babyLines.length > 0 && (
        <Card className="mb-8 bg-terracotta-tint/40 border-terracotta-soft">
          <p className="eyebrow text-[10px]">YOUR FAMILY · 我們家</p>
          <div className="mt-2 space-y-3">
            {babyLines.map((line) => (
              <div
                key={line.babyId}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-serif text-lg">{line.babyName}</p>
                  <p className="text-xs text-ink-soft">
                    {formatDateZh(line.date)} · {humanizeCountdown(line.daysAway)}
                  </p>
                </div>
                <LinkButton
                  href={`/f/${token}/events/new?customSlug=${custom.slug}&babyId=${line.babyId}`}
                  size="sm"
                  variant="ghost"
                >
                  建立 {line.babyName} 的「{custom.title}」活動
                </LinkButton>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <article className="lg:col-span-2 space-y-6">
          <Section title="由來">
            <p className="text-ink leading-relaxed">{custom.origin}</p>
          </Section>

          <Section title="傳統做法">
            <ul className="space-y-2 text-ink leading-relaxed">
              {custom.traditional.map((t, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="text-gold shrink-0">◆</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section title="現代簡化版">
            <ul className="space-y-2 text-ink leading-relaxed">
              {custom.modern.map((t, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="text-sage shrink-0">◇</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Section>

          {custom.slug === "zhua_zhou" && <ZhuaZhouItemsSection />}
        </article>

        <aside className="space-y-4 lg:sticky lg:top-20 self-start">
          <Card>
            <p className="eyebrow text-[10px]">CHECKLIST · 建議清單</p>
            <h3 className="font-serif text-lg mt-1 mb-3">籌備建議</h3>
            <ul className="space-y-2 text-sm">
              {custom.checklist.map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-terracotta mt-1">◯</span>
                  <span className="text-ink leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-ink-mute mt-4 pt-3 border-t border-line-soft">
              建立活動時可一鍵帶入這份清單成為待辦事項。
            </p>
          </Card>

          {custom.notes && (
            <Card className="bg-paper-warm">
              <p className="text-sm text-ink-soft leading-relaxed">
                {custom.notes}
              </p>
            </Card>
          )}

          <Card className="bg-paper-deep">
            <p className="eyebrow text-[10px]">RELATED · 相關習俗</p>
            <ul className="mt-3 space-y-2">
              {CUSTOMS_KB.filter((c) => c.slug !== custom.slug).map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/f/${token}/customs/${c.slug}`}
                    className="flex items-center justify-between text-sm hover:text-terracotta-deep"
                  >
                    <span>{c.title}</span>
                    <span className="text-[11px] text-ink-mute">
                      {c.whenLabel}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </aside>
      </div>
    </FamilyShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card-soft p-5 sm:p-6">
      <p className="eyebrow text-[10px]">{title}</p>
      <h2 className="font-serif text-xl mt-1 mb-3">{title}</h2>
      <div className="text-sm sm:text-base">{children}</div>
    </section>
  );
}

function ZhuaZhouItemsSection() {
  const traditional = ZHUA_ZHOU_PRESETS.filter((p) => !p.modern);
  const modern = ZHUA_ZHOU_PRESETS.filter((p) => p.modern);
  return (
    <section className="card-soft p-5 sm:p-6">
      <p className="eyebrow text-[10px]">ZHUA ZHOU · 抓週物品</p>
      <h2 className="font-serif text-xl mt-1 mb-1">常見抓週物品與象徵</h2>
      <p className="text-xs text-ink-mute mb-5">
        建議擺放 10-15 樣，並依寶寶身高安排距離。建立抓週活動時可選擇要擺放哪些。
      </p>

      <div className="space-y-5">
        <div>
          <p className="text-xs font-medium text-gold mb-2 tracking-wide">傳統項目</p>
          <ul className="grid sm:grid-cols-2 gap-2">
            {traditional.map((item) => (
              <li key={item.name} className="flex items-center gap-2 text-sm">
                <span className="text-lg shrink-0">{item.emoji}</span>
                <div>
                  <span className="text-ink">{item.name}</span>
                  <span className="text-ink-mute"> · </span>
                  <span className="text-ink-soft text-xs">{item.symbolism}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-line-soft">
          <p className="text-xs font-medium text-sky mb-2 tracking-wide">現代加碼</p>
          <ul className="grid sm:grid-cols-2 gap-2">
            {modern.map((item) => (
              <li key={item.name} className="flex items-center gap-2 text-sm">
                <span className="text-lg shrink-0">{item.emoji}</span>
                <div>
                  <span className="text-ink">{item.name}</span>
                  <span className="text-ink-mute"> · </span>
                  <span className="text-ink-soft text-xs">{item.symbolism}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
