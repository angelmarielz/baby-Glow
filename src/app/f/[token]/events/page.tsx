import Link from "next/link";
import { requireFamily } from "@/lib/family";
import { prisma } from "@/lib/db";
import { FamilyShell } from "@/components/family/shell";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  daysUntil,
  formatDateZh,
  humanizeCountdown,
} from "@/lib/date-utils";
import { findCustom } from "@/lib/customs-kb";

interface PageProps {
  params: Promise<{ token: string }>;
}

export const metadata = { title: "活動籌備" };

export default async function EventsIndexPage({ params }: PageProps) {
  const { token } = await params;
  const family = await requireFamily(token);

  const events = await prisma.event.findMany({
    where: { baby: { familyId: family.id } },
    orderBy: { eventDate: "asc" },
    include: {
      baby: true,
      _count: { select: { tasks: true, guests: true } },
      tasks: { select: { done: true } },
    },
  });

  const upcoming = events.filter((e) => daysUntil(e.eventDate) >= -7 && e.status !== "done");
  const past = events.filter((e) => daysUntil(e.eventDate) < -7 || e.status === "done");

  return (
    <FamilyShell familyName={family.name} token={token} current="events">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">EVENTS · 活動籌備</p>
          <h1 className="font-serif text-3xl sm:text-4xl mt-2">
            所有活動
          </h1>
          <p className="text-ink-soft text-sm mt-2 max-w-xl">
            從滿月、收涎、周歲、抓週到自訂家庭活動 — 每個活動都可獨立籌備、指派分工、記錄花費。
          </p>
        </div>
        {family.babies.length > 0 ? (
          <LinkButton href={`/f/${token}/events/new`}>+ 新增活動</LinkButton>
        ) : (
          <p className="text-xs text-ink-mute">先新增寶寶才能建立活動</p>
        )}
      </header>

      {events.length === 0 ? (
        <EmptyState
          icon="📅"
          title="尚未有任何活動"
          description="從習俗知識庫挑一個建立籌備活動，或從上方按鈕新增自訂活動。"
          action={
            family.babies.length > 0 ? (
              <LinkButton href={`/f/${token}/events/new`}>
                建立第一個活動
              </LinkButton>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-10">
          <section>
            <h2 className="font-serif text-xl mb-3">即將到來 · {upcoming.length}</h2>
            {upcoming.length === 0 ? (
              <Card className="text-sm text-ink-soft text-center py-8">
                目前沒有即將到來的活動。
              </Card>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {upcoming.map((event) => (
                  <EventCard key={event.id} token={token} event={event} />
                ))}
              </div>
            )}
          </section>

          {past.length > 0 && (
            <section>
              <h2 className="font-serif text-xl mb-3">已過 · {past.length}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {past.map((event) => (
                  <EventCard key={event.id} token={token} event={event} muted />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </FamilyShell>
  );
}

function EventCard({
  token,
  event,
  muted,
}: {
  token: string;
  event: {
    id: string;
    name: string;
    customSlug: string | null;
    eventDate: Date;
    location: string | null;
    baby: { name: string; nickname: string | null };
    _count: { tasks: number; guests: number };
    tasks: Array<{ done: boolean }>;
  };
  muted?: boolean;
}) {
  const daysAway = daysUntil(event.eventDate);
  const custom = event.customSlug ? findCustom(event.customSlug) : undefined;
  const doneTasks = event.tasks.filter((t) => t.done).length;

  return (
    <Link
      href={`/f/${token}/events/${event.id}`}
      className={`card-soft p-5 flex flex-col gap-2 hover:shadow-lg transition ${muted ? "opacity-70" : ""}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs text-ink-mute truncate">
            {event.baby.nickname || event.baby.name}
            {custom && ` · ${custom.title}`}
          </p>
          <p className="font-serif text-lg mt-0.5 line-clamp-2">{event.name}</p>
        </div>
        {custom ? (
          <Pill tone={custom.tone}>{humanizeCountdown(daysAway)}</Pill>
        ) : (
          <Pill tone="muted">{humanizeCountdown(daysAway)}</Pill>
        )}
      </div>
      <p className="text-xs text-ink-soft">
        {formatDateZh(event.eventDate)}
        {event.location && ` · ${event.location}`}
      </p>
      <div className="flex items-center gap-4 pt-2 mt-auto text-[11px] text-ink-mute border-t border-line-soft">
        <span>
          待辦 {doneTasks}/{event._count.tasks}
        </span>
        <span>賓客 {event._count.guests}</span>
      </div>
    </Link>
  );
}
