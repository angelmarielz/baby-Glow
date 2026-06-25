import Link from "next/link";
import { requireFamily } from "@/lib/family";
import { prisma } from "@/lib/db";
import { FamilyShell } from "@/components/family/shell";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { LinkButton } from "@/components/ui/button";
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
  params: Promise<{ token: string }>;
  searchParams: Promise<{ welcome?: string }>;
}

export default async function FamilyDashboardPage({
  params,
  searchParams,
}: PageProps) {
  const { token } = await params;
  const { welcome } = await searchParams;
  const family = await requireFamily(token);

  const [recentDiaries, recentMilestones, upcomingTasks] = await Promise.all([
    prisma.diaryEntry.findMany({
      where: { baby: { familyId: family.id } },
      orderBy: { entryDate: "desc" },
      take: 5,
      include: { baby: true },
    }),
    prisma.milestone.findMany({
      where: { baby: { familyId: family.id } },
      orderBy: { occurredAt: "desc" },
      take: 5,
      include: { baby: true },
    }),
    prisma.task.findMany({
      where: {
        done: false,
        event: { baby: { familyId: family.id } },
      },
      orderBy: [{ dueDate: "asc" }, { createdAt: "asc" }],
      take: 5,
      include: {
        event: { include: { baby: true } },
        assignee: true,
      },
    }),
  ]);

  const upcomingCustoms = family.babies
    .flatMap((baby) => {
      return allCustomDates(baby.birthDate).map((c) => {
        const customDef = findCustom(c.slug)!;
        return {
          babyId: baby.id,
          babyName: baby.nickname || baby.name,
          custom: customDef,
          date: c.date,
          daysAway: daysUntil(c.date),
        };
      });
    })
    .filter((item) => item.daysAway >= -7 && item.daysAway <= 365)
    .sort((a, b) => a.daysAway - b.daysAway)
    .slice(0, 6);

  return (
    <FamilyShell familyName={family.name} token={token} current="dashboard">
      {welcome === "1" && <WelcomeBanner token={token} />}

      <section className="mb-10">
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="eyebrow">BABIES · 寶寶</p>
            <h1 className="font-serif text-2xl sm:text-3xl mt-1">
              我們家的寶貝
            </h1>
          </div>
          <LinkButton
            href={`/f/${token}/babies/new`}
            variant="ghost"
            size="sm"
          >
            + 新增寶寶
          </LinkButton>
        </div>

        {family.babies.length === 0 ? (
          <EmptyState
            icon="👶"
            title="還沒有任何寶寶資料"
            description="新增寶寶後，系統會自動推算滿月、收涎、周歲等習俗日期。"
            action={
              <LinkButton href={`/f/${token}/babies/new`}>
                新增第一位寶寶
              </LinkButton>
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {family.babies.map((baby) => (
              <BabyCard
                key={baby.id}
                token={token}
                baby={baby}
                customsCount={6}
              />
            ))}
          </div>
        )}
      </section>

      <section className="mb-10">
        <div className="flex items-end justify-between mb-4">
          <div>
            <p className="eyebrow">UPCOMING · 即將到來</p>
            <h2 className="font-serif text-xl sm:text-2xl mt-1">
              這段時間的重要日子
            </h2>
          </div>
          <Link
            href={`/f/${token}/customs`}
            className="text-sm text-ink-soft hover:text-terracotta-deep"
          >
            習俗知識庫 →
          </Link>
        </div>

        {upcomingCustoms.length === 0 ? (
          <Card className="text-center text-ink-soft py-8">
            目前沒有即將到來的習俗日。
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {upcomingCustoms.map((item, i) => (
              <Card key={i} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-ink-mute">
                      {item.babyName} · {item.custom.whenLabel}
                    </p>
                    <p className="font-serif text-lg mt-0.5">
                      {item.custom.title}
                    </p>
                  </div>
                  <Pill tone={item.custom.tone}>
                    {humanizeCountdown(item.daysAway)}
                  </Pill>
                </div>
                <p className="text-sm text-ink-soft line-clamp-2">
                  {item.custom.oneLiner}
                </p>
                <div className="flex items-center justify-between pt-2 border-t border-line-soft mt-auto">
                  <span className="text-xs text-ink-mute">
                    {formatDateZh(item.date)}
                  </span>
                  <Link
                    href={`/f/${token}/customs/${item.custom.slug}`}
                    className="text-xs text-terracotta-deep hover:underline"
                  >
                    看詳情 →
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="grid lg:grid-cols-3 gap-6">
        <SummaryColumn
          title="待辦"
          eyebrow="TODO"
          link={{ href: `/f/${token}/events`, label: "全部活動 →" }}
          empty={
            <EmptyState
              icon="📝"
              title="目前沒有待辦"
              description="建立活動後可新增待辦並指派家人。"
            />
          }
          hasItems={upcomingTasks.length > 0}
        >
          {upcomingTasks.map((task) => (
            <li
              key={task.id}
              className="flex items-start justify-between gap-3 py-3 border-b border-line-soft last:border-b-0"
            >
              <div className="min-w-0">
                <p className="text-sm text-ink line-clamp-2">{task.content}</p>
                <p className="text-[11px] text-ink-mute mt-0.5">
                  {task.event.baby.nickname || task.event.baby.name} · {task.event.name}
                  {task.assignee && ` · 指派給 ${task.assignee.name}`}
                </p>
              </div>
              {task.dueDate && (
                <span className="shrink-0 text-[11px] text-ink-soft mt-0.5">
                  {humanizeCountdown(daysUntil(task.dueDate))}
                </span>
              )}
            </li>
          ))}
        </SummaryColumn>

        <SummaryColumn
          title="最近的里程碑"
          eyebrow="MILESTONES"
          link={
            family.babies[0]
              ? {
                  href: `/f/${token}/babies/${family.babies[0].id}/milestones`,
                  label: `${family.babies[0].nickname || family.babies[0].name}的里程碑 →`,
                }
              : undefined
          }
          empty={
            <EmptyState
              icon="✨"
              title="還沒有里程碑"
              description="第一次翻身、長牙、走路… 一個都別錯過。"
            />
          }
          hasItems={recentMilestones.length > 0}
        >
          {recentMilestones.map((m) => (
            <li
              key={m.id}
              className="flex items-start justify-between gap-3 py-3 border-b border-line-soft last:border-b-0"
            >
              <div className="min-w-0">
                <p className="text-sm text-ink">{m.title}</p>
                <p className="text-[11px] text-ink-mute mt-0.5">
                  {m.baby.nickname || m.baby.name} · {formatDateZh(m.occurredAt)}
                </p>
              </div>
              <span className="shrink-0 text-xs text-ink-soft">
                {ageDisplay(m.baby.birthDate, m.occurredAt)}
              </span>
            </li>
          ))}
        </SummaryColumn>

        <SummaryColumn
          title="最新日記"
          eyebrow="DIARY"
          link={
            family.babies[0]
              ? {
                  href: `/f/${token}/babies/${family.babies[0].id}/diary`,
                  label: "翻開日記 →",
                }
              : undefined
          }
          empty={
            <EmptyState
              icon="📖"
              title="還沒有日記"
              description="每天記一點點，長大後是珍貴的回憶。"
            />
          }
          hasItems={recentDiaries.length > 0}
        >
          {recentDiaries.map((d) => (
            <li
              key={d.id}
              className="py-3 border-b border-line-soft last:border-b-0"
            >
              <p className="text-[11px] text-ink-mute">
                {d.baby.nickname || d.baby.name} · {formatDateZh(d.entryDate)}
              </p>
              <p className="text-sm text-ink mt-1 line-clamp-3">{d.text}</p>
            </li>
          ))}
        </SummaryColumn>
      </section>
    </FamilyShell>
  );
}

function BabyCard({
  token,
  baby,
  customsCount,
}: {
  token: string;
  baby: {
    id: string;
    name: string;
    nickname: string | null;
    gender: string;
    birthDate: Date;
    avatarUrl: string | null;
  };
  customsCount: number;
}) {
  const upcoming = allCustomDates(baby.birthDate)
    .map((c) => ({ ...c, daysAway: daysUntil(c.date) }))
    .filter((c) => c.daysAway >= 0)
    .sort((a, b) => a.daysAway - b.daysAway)
    .slice(0, 2);

  const genderEmoji =
    baby.gender === "male" ? "👦" : baby.gender === "female" ? "👧" : "🌱";

  return (
    <Link
      href={`/f/${token}/babies/${baby.id}`}
      className="card-soft p-5 flex flex-col gap-3 hover:shadow-lg transition group"
    >
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-full bg-terracotta-tint flex items-center justify-center text-2xl shrink-0 overflow-hidden">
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
        <div className="min-w-0 flex-1">
          <p className="font-serif text-xl text-ink leading-tight group-hover:text-terracotta-deep">
            {baby.nickname || baby.name}
          </p>
          {baby.nickname && (
            <p className="text-[11px] text-ink-mute mt-0.5 truncate">
              {baby.name}
            </p>
          )}
          <p className="text-xs text-ink-soft mt-1">
            {ageDisplay(baby.birthDate)}
          </p>
        </div>
      </div>

      <div className="divider-soft" />

      <div>
        <p className="text-[11px] text-ink-mute mb-2">下兩個重要日子</p>
        <ul className="space-y-1.5">
          {upcoming.map((u) => {
            const def = findCustom(u.slug)!;
            return (
              <li
                key={u.slug}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-ink">{def.title}</span>
                <span className="text-ink-soft text-xs">
                  {humanizeCountdown(u.daysAway)}
                </span>
              </li>
            );
          })}
          {upcoming.length === 0 && (
            <li className="text-xs text-ink-mute">
              所有預設習俗都已過囉，可建立自訂活動。
            </li>
          )}
        </ul>
      </div>

      <div className="flex items-center justify-between pt-1 text-[11px] text-ink-mute">
        <span>共 {customsCount} 個傳統時刻</span>
        <span className="text-terracotta-deep group-hover:translate-x-0.5 transition">
          進入寶寶頁 →
        </span>
      </div>
    </Link>
  );
}

function SummaryColumn({
  title,
  eyebrow,
  link,
  empty,
  hasItems,
  children,
}: {
  title: string;
  eyebrow: string;
  link?: { href: string; label: string };
  empty: React.ReactNode;
  hasItems: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="card-soft p-5 flex flex-col">
      <div className="flex items-end justify-between mb-2">
        <div>
          <p className="eyebrow text-[10px]">{eyebrow}</p>
          <h3 className="font-serif text-lg mt-0.5">{title}</h3>
        </div>
        {link && (
          <Link
            href={link.href}
            className="text-[11px] text-ink-soft hover:text-terracotta-deep"
          >
            {link.label}
          </Link>
        )}
      </div>
      {hasItems ? <ul className="-mb-3">{children}</ul> : empty}
    </div>
  );
}

function WelcomeBanner({ token }: { token: string }) {
  return (
    <div className="mb-6 p-4 sm:p-5 card-soft border-terracotta-soft bg-terracotta-tint/40">
      <p className="eyebrow text-[10px]">WELCOME · 歡迎</p>
      <p className="font-serif text-lg mt-1">家庭建立完成 🎉</p>
      <p className="text-ink-soft text-sm mt-1 leading-relaxed">
        這個網址是你的專屬編輯連結 — 分享給家人即可一起紀錄。
        建議先到「
        <Link href={`/f/${token}/settings`} className="underline text-terracotta-deep">
          家庭設定
        </Link>
        」邀請其他家人加入，或直接從這個頁面開始紀錄寶寶的日常。
      </p>
    </div>
  );
}
