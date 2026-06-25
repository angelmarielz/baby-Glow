import Link from "next/link";
import { notFound } from "next/navigation";
import { requireFamily } from "@/lib/family";
import { prisma } from "@/lib/db";
import { FamilyShell } from "@/components/family/shell";
import { BabyHeader } from "@/components/baby/baby-header";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { LinkButton } from "@/components/ui/button";
import { BackLink } from "@/components/ui/back-link";
import { EmptyState } from "@/components/ui/empty-state";
import {
  allCustomDates,
  ageDisplay,
  daysUntil,
  formatDateZh,
  humanizeCountdown,
} from "@/lib/date-utils";
import { findCustom } from "@/lib/customs-kb";

interface PageProps {
  params: Promise<{ token: string; babyId: string }>;
}

export default async function BabyOverviewPage({ params }: PageProps) {
  const { token, babyId } = await params;
  const family = await requireFamily(token);
  const baby = await prisma.baby.findFirst({
    where: { id: babyId, familyId: family.id },
    include: {
      growthMetrics: { orderBy: { measuredAt: "desc" }, take: 1 },
      milestones: { orderBy: { occurredAt: "desc" }, take: 3 },
      diaryEntries: { orderBy: { entryDate: "desc" }, take: 3 },
      events: { orderBy: { eventDate: "asc" }, take: 5 },
      _count: {
        select: {
          growthMetrics: true,
          milestones: true,
          diaryEntries: true,
          events: true,
        },
      },
    },
  });

  if (!baby) notFound();

  const customs = allCustomDates(baby.birthDate)
    .map((c) => ({
      ...c,
      def: findCustom(c.slug)!,
      daysAway: daysUntil(c.date),
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const latestMetric = baby.growthMetrics[0];

  return (
    <FamilyShell familyName={family.name} token={token} current="dashboard">
      <BackLink href={`/f/${token}`}>返回家庭首頁</BackLink>
      <div className="mt-2" />
      <BabyHeader token={token} baby={baby} current="overview" />

      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        <Stat
          label="成長紀錄"
          value={`${baby._count.growthMetrics} 筆`}
          sub={
            latestMetric
              ? `最新：${formatDateZh(latestMetric.measuredAt)}${latestMetric.heightCm ? ` · ${latestMetric.heightCm} cm` : ""}${latestMetric.weightG ? ` / ${(latestMetric.weightG / 1000).toFixed(2)} kg` : ""}`
              : "尚未紀錄"
          }
          href={`/f/${token}/babies/${baby.id}/growth`}
        />
        <Stat
          label="里程碑"
          value={`${baby._count.milestones} 個`}
          sub={
            baby.milestones[0]
              ? `最新：${baby.milestones[0].title}`
              : "尚未紀錄"
          }
          href={`/f/${token}/babies/${baby.id}/milestones`}
        />
        <Stat
          label="日記"
          value={`${baby._count.diaryEntries} 篇`}
          sub={
            baby.diaryEntries[0]
              ? `最新：${formatDateZh(baby.diaryEntries[0].entryDate)}`
              : "尚未紀錄"
          }
          href={`/f/${token}/babies/${baby.id}/diary`}
        />
      </div>

      {/* 習俗時間軸 */}
      <section className="mb-10">
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="eyebrow">CUSTOMS · 習俗時間軸</p>
            <h2 className="font-serif text-xl sm:text-2xl mt-1">
              重要的傳統時刻
            </h2>
          </div>
          <Link
            href={`/f/${token}/customs`}
            className="text-sm text-ink-soft hover:text-terracotta-deep"
          >
            知識庫 →
          </Link>
        </div>

        <ol className="card-soft p-0 overflow-hidden">
          {customs.map((c, i) => {
            const isLast = i === customs.length - 1;
            const matchedEvent = baby.events.find(
              (e) => e.customSlug === c.slug,
            );
            return (
              <li
                key={c.slug}
                className={`flex flex-col sm:flex-row gap-3 sm:gap-5 p-5 ${!isLast ? "border-b border-line-soft" : ""}`}
              >
                <div className="sm:w-32 shrink-0">
                  <p className="font-serif text-base text-ink">
                    {formatDateZh(c.date)}
                  </p>
                  <p className="text-xs text-ink-mute mt-0.5">
                    {ageDisplay(baby.birthDate, c.date)}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-serif text-lg">{c.def.title}</h3>
                    <Pill tone={c.def.tone}>
                      {humanizeCountdown(c.daysAway)}
                    </Pill>
                  </div>
                  <p className="text-sm text-ink-soft leading-relaxed">
                    {c.def.oneLiner}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-3 text-xs">
                    <Link
                      href={`/f/${token}/customs/${c.slug}`}
                      className="text-terracotta-deep hover:underline"
                    >
                      看習俗詳情 →
                    </Link>
                    {matchedEvent ? (
                      <Link
                        href={`/f/${token}/events/${matchedEvent.id}`}
                        className="text-sage-deep hover:underline"
                      >
                        已建立活動「{matchedEvent.name}」→
                      </Link>
                    ) : (
                      <Link
                        href={`/f/${token}/events/new?customSlug=${c.slug}&babyId=${baby.id}`}
                        className="text-ink-soft hover:text-terracotta-deep"
                      >
                        + 建立活動籌備
                      </Link>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* 最近的紀錄 */}
      <section className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="eyebrow text-[10px]">RECENT MILESTONES</p>
              <h3 className="font-serif text-lg mt-0.5">最近的里程碑</h3>
            </div>
            <Link
              href={`/f/${token}/babies/${baby.id}/milestones`}
              className="text-xs text-ink-soft hover:text-terracotta-deep"
            >
              全部 →
            </Link>
          </div>
          {baby.milestones.length === 0 ? (
            <EmptyState
              icon="✨"
              title="尚未紀錄任何里程碑"
              description="第一次翻身、長牙、走路… 一個都別錯過。"
              action={
                <LinkButton
                  href={`/f/${token}/babies/${baby.id}/milestones`}
                  size="sm"
                >
                  紀錄第一個里程碑
                </LinkButton>
              }
            />
          ) : (
            <ul>
              {baby.milestones.map((m) => (
                <li
                  key={m.id}
                  className="flex items-start justify-between gap-3 py-3 border-b border-line-soft last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm text-ink">{m.title}</p>
                    <p className="text-[11px] text-ink-mute mt-0.5">
                      {formatDateZh(m.occurredAt)} ·{" "}
                      {ageDisplay(baby.birthDate, m.occurredAt)}
                    </p>
                    {m.description && (
                      <p className="text-xs text-ink-soft mt-1 line-clamp-2">
                        {m.description}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <div className="flex items-end justify-between mb-3">
            <div>
              <p className="eyebrow text-[10px]">RECENT DIARY</p>
              <h3 className="font-serif text-lg mt-0.5">最近的日記</h3>
            </div>
            <Link
              href={`/f/${token}/babies/${baby.id}/diary`}
              className="text-xs text-ink-soft hover:text-terracotta-deep"
            >
              全部 →
            </Link>
          </div>
          {baby.diaryEntries.length === 0 ? (
            <EmptyState
              icon="📖"
              title="尚未寫日記"
              description="記下今天寶寶做了什麼可愛的事，是長大後最珍貴的回憶。"
              action={
                <LinkButton
                  href={`/f/${token}/babies/${baby.id}/diary`}
                  size="sm"
                >
                  寫第一篇日記
                </LinkButton>
              }
            />
          ) : (
            <ul>
              {baby.diaryEntries.map((d) => (
                <li
                  key={d.id}
                  className="py-3 border-b border-line-soft last:border-b-0"
                >
                  <p className="text-[11px] text-ink-mute">
                    {formatDateZh(d.entryDate)}
                    {d.author && ` · ${d.author}`}
                  </p>
                  <p className="text-sm text-ink mt-1 line-clamp-3">{d.text}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </FamilyShell>
  );
}

function Stat({
  label,
  value,
  sub,
  href,
}: {
  label: string;
  value: string;
  sub: string;
  href: string;
}) {
  return (
    <Link href={href} className="card-soft p-5 hover:shadow-lg transition group">
      <p className="eyebrow text-[10px]">{label}</p>
      <p className="font-serif text-2xl mt-1 group-hover:text-terracotta-deep">
        {value}
      </p>
      <p className="text-xs text-ink-soft mt-1 line-clamp-2">{sub}</p>
    </Link>
  );
}
