import Link from "next/link";
import { notFound } from "next/navigation";
import { requireFamily } from "@/lib/family";
import { prisma } from "@/lib/db";
import { FamilyShell } from "@/components/family/shell";
import { Card } from "@/components/ui/card";
import { Pill } from "@/components/ui/pill";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { AutosubmitSelect, AutosubmitOnBlurInput } from "@/components/ui/autosubmit";
import { BackLink } from "@/components/ui/back-link";
import {
  daysUntil,
  formatDateZh,
  humanizeCountdown,
} from "@/lib/date-utils";
import { findCustom, ZHUA_ZHOU_PRESETS } from "@/lib/customs-kb";
import { formatTWD } from "@/lib/utils";
import {
  addTask,
  toggleTask,
  deleteTask,
  addGuest,
  toggleGuestNotified,
  setGuestAttending,
  deleteGuest,
  addExpense,
  updateExpenseActual,
  deleteExpense,
  addZhuaZhouItem,
  recordPick,
  deleteZhuaZhouItem,
  updateEvent,
  deleteEvent,
} from "./actions";

interface PageProps {
  params: Promise<{ token: string; eventId: string }>;
}

export const metadata = { title: "活動詳情" };

export default async function EventDetailPage({ params }: PageProps) {
  const { token, eventId } = await params;
  const family = await requireFamily(token);
  const event = await prisma.event.findFirst({
    where: { id: eventId, baby: { familyId: family.id } },
    include: {
      baby: true,
      tasks: {
        include: { assignee: true },
        orderBy: [{ done: "asc" }, { position: "asc" }],
      },
      guests: { orderBy: { createdAt: "asc" } },
      expenses: { orderBy: { createdAt: "asc" } },
      zhuaZhouItems: { orderBy: { position: "asc" } },
    },
  });
  if (!event) notFound();

  const custom = event.customSlug ? findCustom(event.customSlug) : undefined;
  const daysAway = daysUntil(event.eventDate);

  const doneTasks = event.tasks.filter((t) => t.done).length;
  const totalPlanned = event.expenses.reduce(
    (s, e) => s + e.plannedCents,
    0,
  );
  const totalActual = event.expenses.reduce(
    (s, e) => s + e.actualCents,
    0,
  );
  const yesGuests = event.guests.filter((g) => g.attending === "yes").length;
  const notifiedGuests = event.guests.filter((g) => g.notified).length;
  const pickedItems = event.zhuaZhouItems.filter((i) => i.picked);

  return (
    <FamilyShell familyName={family.name} token={token} current="events">
      <BackLink href={`/f/${token}/events`}>返回活動列表</BackLink>

      {/* Hero with countdown */}
      <section className="mt-4 mb-8 card-soft p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-xs text-ink-mute">
            {event.baby.nickname || event.baby.name}
            {custom && ` · ${custom.title}`}
          </span>
          <span className="text-ink-mute">·</span>
          <Link
            href={`/f/${token}/babies/${event.baby.id}`}
            className="text-xs text-terracotta-deep hover:underline"
          >
            寶寶頁 →
          </Link>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl text-ink">
              {event.name}
            </h1>
            <p className="text-ink-soft text-sm mt-2">
              {formatDateZh(event.eventDate)}
              {event.location && ` · ${event.location}`}
            </p>
          </div>
          <div className="text-right">
            {custom ? (
              <Pill tone={custom.tone}>{humanizeCountdown(daysAway)}</Pill>
            ) : (
              <Pill tone="muted">{humanizeCountdown(daysAway)}</Pill>
            )}
            <p className="text-[11px] text-ink-mute mt-2">
              狀態：{statusLabel(event.status)}
            </p>
          </div>
        </div>
        {custom && (
          <div className="mt-4 pt-4 border-t border-line-soft text-sm text-ink-soft leading-relaxed">
            <Link
              href={`/f/${token}/customs/${custom.slug}`}
              className="text-terracotta-deep hover:underline"
            >
              {custom.title}
            </Link>{" "}
            — {custom.oneLiner}
          </div>
        )}
      </section>

      {/* Summary stats */}
      <section className="grid sm:grid-cols-4 gap-3 mb-8">
        <StatTile label="待辦" value={`${doneTasks} / ${event.tasks.length}`} hint="已完成 / 全部" />
        <StatTile label="賓客" value={`${yesGuests}`} hint={`已通知 ${notifiedGuests} 人`} />
        <StatTile
          label="預估花費"
          value={formatTWD(totalPlanned)}
          hint={`實際 ${formatTWD(totalActual)}`}
        />
        {custom?.slug === "zhua_zhou" ? (
          <StatTile
            label="抓週物品"
            value={`${pickedItems.length} / ${event.zhuaZhouItems.length}`}
            hint="已抓取 / 全部"
          />
        ) : (
          <StatTile
            label="所剩天數"
            value={`${Math.abs(daysAway)} 天`}
            hint={daysAway >= 0 ? "倒數中" : "已過"}
          />
        )}
      </section>

      <div className="grid lg:grid-cols-2 gap-6">
        <TasksSection token={token} eventId={eventId} event={event} members={family.members} />
        <GuestsSection token={token} eventId={eventId} event={event} />
        <ExpensesSection token={token} eventId={eventId} event={event} />
        {custom?.slug === "zhua_zhou" ? (
          <ZhuaZhouSection token={token} eventId={eventId} event={event} />
        ) : (
          <NotesSection token={token} eventId={eventId} event={event} />
        )}
      </div>

      {custom?.slug === "zhua_zhou" && (
        <div className="mt-6">
          <NotesSection token={token} eventId={eventId} event={event} />
        </div>
      )}

      <EventSettings token={token} eventId={eventId} event={event} />
    </FamilyShell>
  );
}

function statusLabel(s: string) {
  switch (s) {
    case "done":
      return "已完成";
    case "cancelled":
      return "已取消";
    default:
      return "籌備中";
  }
}

function StatTile({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="card-soft p-4">
      <p className="text-xs text-ink-soft">{label}</p>
      <p className="font-serif text-2xl mt-1 text-ink">{value}</p>
      <p className="text-[11px] text-ink-mute mt-1">{hint}</p>
    </div>
  );
}

// ===================================================================
// Tasks
// ===================================================================

function TasksSection({
  token,
  eventId,
  event,
  members,
}: {
  token: string;
  eventId: string;
  event: {
    tasks: Array<{
      id: string;
      content: string;
      done: boolean;
      dueDate: Date | null;
      assignee: { id: string; name: string } | null;
    }>;
  };
  members: Array<{ id: string; name: string; relation: string | null }>;
}) {
  const add = async (formData: FormData) => {
    "use server";
    await addTask(token, eventId, formData);
  };
  const toggle = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") await toggleTask(token, eventId, id);
  };
  const remove = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") await deleteTask(token, eventId, id);
  };

  return (
    <Card className="lg:col-span-1">
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <p className="eyebrow text-[10px]">TASKS · 待辦</p>
          <h2 className="font-serif text-xl mt-0.5">籌備待辦</h2>
        </div>
        <span className="text-xs text-ink-soft">
          {event.tasks.filter((t) => t.done).length} / {event.tasks.length}
        </span>
      </div>

      {event.tasks.length === 0 ? (
        <p className="text-sm text-ink-soft py-4 text-center">尚未新增待辦。</p>
      ) : (
        <ul className="-mx-1 mb-4">
          {event.tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-start gap-3 px-1 py-2.5 border-b border-line-soft last:border-b-0"
            >
              <form action={toggle}>
                <input type="hidden" name="id" value={task.id} />
                <button
                  type="submit"
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition ${task.done ? "bg-sage border-sage text-white" : "border-line hover:border-terracotta"}`}
                  aria-label={task.done ? "標為未完成" : "標為已完成"}
                >
                  {task.done && (
                    <svg
                      viewBox="0 0 20 20"
                      className="w-3 h-3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 10l4 4 8-8" />
                    </svg>
                  )}
                </button>
              </form>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm ${task.done ? "line-through text-ink-mute" : "text-ink"}`}
                >
                  {task.content}
                </p>
                <p className="text-[11px] text-ink-mute mt-0.5">
                  {task.assignee && `指派給 ${task.assignee.name}`}
                  {task.assignee && task.dueDate && " · "}
                  {task.dueDate && (
                    <>
                      {formatDateZh(task.dueDate)} ·{" "}
                      {humanizeCountdown(daysUntil(task.dueDate))}
                    </>
                  )}
                </p>
              </div>
              <form action={remove}>
                <input type="hidden" name="id" value={task.id} />
                <button
                  type="submit"
                  className="text-[11px] text-ink-mute hover:text-red-600"
                  aria-label="刪除"
                >
                  ✕
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form action={add} className="grid grid-cols-1 gap-2">
        <Input
          name="content"
          placeholder="新增待辦…例：訂彌月禮盒"
          required
          maxLength={120}
        />
        <div className="grid grid-cols-2 gap-2">
          <Select name="assigneeId" defaultValue="">
            <option value="">— 不指派 —</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
                {m.relation ? `（${m.relation}）` : ""}
              </option>
            ))}
          </Select>
          <Input type="date" name="dueDate" />
        </div>
        <Button type="submit" size="sm" className="justify-self-end">
          + 新增
        </Button>
      </form>
    </Card>
  );
}

// ===================================================================
// Guests
// ===================================================================

function GuestsSection({
  token,
  eventId,
  event,
}: {
  token: string;
  eventId: string;
  event: {
    guests: Array<{
      id: string;
      name: string;
      relation: string | null;
      notified: boolean;
      attending: string;
    }>;
  };
}) {
  const add = async (formData: FormData) => {
    "use server";
    await addGuest(token, eventId, formData);
  };
  const toggleNotify = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") await toggleGuestNotified(token, eventId, id);
  };
  const setAttending = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    const value = formData.get("attending");
    if (typeof id === "string" && typeof value === "string") {
      await setGuestAttending(token, eventId, id, value);
    }
  };
  const remove = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") await deleteGuest(token, eventId, id);
  };

  return (
    <Card>
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <p className="eyebrow text-[10px]">GUESTS · 賓客</p>
          <h2 className="font-serif text-xl mt-0.5">通知名單</h2>
        </div>
        <span className="text-xs text-ink-soft">{event.guests.length} 人</span>
      </div>

      {event.guests.length === 0 ? (
        <p className="text-sm text-ink-soft py-4 text-center">
          尚未加入賓客。新增後可追蹤通知與出席狀況。
        </p>
      ) : (
        <ul className="-mx-1 mb-4">
          {event.guests.map((guest) => (
            <li
              key={guest.id}
              className="flex items-center gap-3 px-1 py-2.5 border-b border-line-soft last:border-b-0"
            >
              <form action={toggleNotify}>
                <input type="hidden" name="id" value={guest.id} />
                <button
                  type="submit"
                  className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] ${guest.notified ? "bg-sage border-sage text-white" : "border-line text-ink-mute"}`}
                  aria-label={guest.notified ? "標為未通知" : "標為已通知"}
                  title={guest.notified ? "已通知" : "尚未通知"}
                >
                  {guest.notified ? "✓" : "○"}
                </button>
              </form>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-ink truncate">
                  {guest.name}
                  {guest.relation && (
                    <span className="text-ink-mute"> · {guest.relation}</span>
                  )}
                </p>
              </div>
              <form action={setAttending}>
                <input type="hidden" name="id" value={guest.id} />
                <AutosubmitSelect
                  name="attending"
                  defaultValue={guest.attending}
                >
                  <option value="pending">未回覆</option>
                  <option value="yes">會出席</option>
                  <option value="maybe">不確定</option>
                  <option value="no">不出席</option>
                </AutosubmitSelect>
              </form>
              <form action={remove}>
                <input type="hidden" name="id" value={guest.id} />
                <button
                  type="submit"
                  className="text-[11px] text-ink-mute hover:text-red-600"
                  aria-label="刪除"
                >
                  ✕
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form action={add} className="grid grid-cols-3 gap-2">
        <Input name="name" placeholder="姓名" required maxLength={30} />
        <Input name="relation" placeholder="關係（例：阿姨）" maxLength={20} />
        <Button type="submit" size="sm">
          + 新增
        </Button>
      </form>
    </Card>
  );
}

// ===================================================================
// Expenses
// ===================================================================

function ExpensesSection({
  token,
  eventId,
  event,
}: {
  token: string;
  eventId: string;
  event: {
    expenses: Array<{
      id: string;
      item: string;
      plannedCents: number;
      actualCents: number;
      note: string | null;
    }>;
  };
}) {
  const add = async (formData: FormData) => {
    "use server";
    await addExpense(token, eventId, formData);
  };
  const updateActual = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    const v = formData.get("actualTwd");
    if (typeof id === "string" && typeof v === "string") {
      await updateExpenseActual(token, eventId, id, v);
    }
  };
  const remove = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") await deleteExpense(token, eventId, id);
  };

  const totalPlanned = event.expenses.reduce((s, e) => s + e.plannedCents, 0);
  const totalActual = event.expenses.reduce((s, e) => s + e.actualCents, 0);

  return (
    <Card>
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <p className="eyebrow text-[10px]">BUDGET · 預算</p>
          <h2 className="font-serif text-xl mt-0.5">簡易記帳</h2>
        </div>
        <span className="text-xs text-ink-soft">
          {formatTWD(totalActual)} / {formatTWD(totalPlanned)}
        </span>
      </div>

      {event.expenses.length === 0 ? (
        <p className="text-sm text-ink-soft py-4 text-center">
          尚未紀錄任何花費。
        </p>
      ) : (
        <ul className="-mx-1 mb-4">
          {event.expenses.map((expense) => (
            <li
              key={expense.id}
              className="px-1 py-2.5 border-b border-line-soft last:border-b-0"
            >
              <div className="flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink">{expense.item}</p>
                  <p className="text-[11px] text-ink-mute">
                    預估 {formatTWD(expense.plannedCents)}
                  </p>
                </div>
                <form
                  action={updateActual}
                  className="flex items-center gap-1.5"
                >
                  <input type="hidden" name="id" value={expense.id} />
                  <AutosubmitOnBlurInput
                    type="number"
                    inputMode="decimal"
                    name="actualTwd"
                    step="1"
                    min="0"
                    defaultValue={
                      expense.actualCents
                        ? (expense.actualCents / 100).toString()
                        : ""
                    }
                    placeholder="實際"
                  />
                </form>
                <form action={remove}>
                  <input type="hidden" name="id" value={expense.id} />
                  <button
                    type="submit"
                    className="text-[11px] text-ink-mute hover:text-red-600"
                    aria-label="刪除"
                  >
                    ✕
                  </button>
                </form>
              </div>
              {expense.note && (
                <p className="text-[11px] text-ink-soft italic mt-0.5 px-1">
                  {expense.note}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <form action={add} className="grid grid-cols-1 gap-2">
        <Input name="item" placeholder="項目（例：餐廳訂金）" required maxLength={60} />
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            inputMode="decimal"
            name="plannedTwd"
            step="1"
            min="0"
            placeholder="預估 NT$"
          />
          <Input
            type="number"
            inputMode="decimal"
            name="actualTwd"
            step="1"
            min="0"
            placeholder="實際 NT$"
          />
        </div>
        <Input name="note" placeholder="備註（選填）" maxLength={100} />
        <Button type="submit" size="sm" className="justify-self-end">
          + 新增
        </Button>
      </form>

      <p className="text-[11px] text-ink-mute mt-3 pt-3 border-t border-line-soft">
        本系統不涉及金流，僅作為簡易記帳。
      </p>
    </Card>
  );
}

// ===================================================================
// Zhua Zhou items
// ===================================================================

function ZhuaZhouSection({
  token,
  eventId,
  event,
}: {
  token: string;
  eventId: string;
  event: {
    zhuaZhouItems: Array<{
      id: string;
      name: string;
      symbolism: string | null;
      picked: boolean;
      pickOrder: number | null;
    }>;
  };
}) {
  const add = async (formData: FormData) => {
    "use server";
    await addZhuaZhouItem(token, eventId, formData);
  };
  const pick = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") await recordPick(token, eventId, id);
  };
  const remove = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") await deleteZhuaZhouItem(token, eventId, id);
  };

  const sortedByPick = [...event.zhuaZhouItems].sort((a, b) => {
    if (a.picked && b.picked) {
      return (a.pickOrder ?? 0) - (b.pickOrder ?? 0);
    }
    if (a.picked) return -1;
    if (b.picked) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <Card>
      <div className="flex items-baseline justify-between mb-3">
        <div>
          <p className="eyebrow text-[10px]">ZHUA ZHOU · 抓週</p>
          <h2 className="font-serif text-xl mt-0.5">抓週物品紀錄</h2>
        </div>
        <span className="text-xs text-ink-soft">
          {event.zhuaZhouItems.filter((i) => i.picked).length} / {event.zhuaZhouItems.length} 抓取
        </span>
      </div>

      {event.zhuaZhouItems.length === 0 ? (
        <p className="text-sm text-ink-soft py-4 text-center">
          尚未加入抓週物品。下方可一鍵帶入常見傳統項目。
        </p>
      ) : (
        <ul className="-mx-1 mb-4">
          {sortedByPick.map((item) => (
            <li
              key={item.id}
              className={`flex items-center gap-3 px-1 py-2 border-b border-line-soft last:border-b-0 ${item.picked ? "bg-gold-soft/30 rounded" : ""}`}
            >
              <form action={pick}>
                <input type="hidden" name="id" value={item.id} />
                <button
                  type="submit"
                  className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs transition ${item.picked ? "bg-gold border-gold text-white" : "border-line text-ink-mute hover:border-gold"}`}
                  title={item.picked ? "取消勾選" : "紀錄寶寶抓到這個"}
                >
                  {item.picked ? item.pickOrder : ""}
                </button>
              </form>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-ink">{item.name}</p>
                {item.symbolism && (
                  <p className="text-[11px] text-ink-mute">{item.symbolism}</p>
                )}
              </div>
              <form action={remove}>
                <input type="hidden" name="id" value={item.id} />
                <button
                  type="submit"
                  className="text-[11px] text-ink-mute hover:text-red-600"
                  aria-label="刪除"
                >
                  ✕
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form action={add} className="grid grid-cols-1 gap-2 mb-3">
        <Input name="name" placeholder="物品名稱" required maxLength={20} />
        <Input
          name="symbolism"
          placeholder="象徵意義（例：作家、工程師）"
          maxLength={50}
        />
        <Button type="submit" size="sm" className="justify-self-end">
          + 新增
        </Button>
      </form>

      <details className="mt-3 pt-3 border-t border-line-soft">
        <summary className="text-xs text-terracotta-deep cursor-pointer hover:underline">
          看一下常見抓週物品（19 項）
        </summary>
        <ul className="mt-3 grid grid-cols-2 gap-1.5 text-[11px]">
          {ZHUA_ZHOU_PRESETS.map((p) => (
            <li key={p.name} className="text-ink-soft">
              <span className="mr-1">{p.emoji}</span>
              {p.name}
              <span className="text-ink-mute">（{p.symbolism}）</span>
            </li>
          ))}
        </ul>
      </details>
    </Card>
  );
}

// ===================================================================
// Notes
// ===================================================================

function NotesSection({
  token,
  eventId,
  event,
}: {
  token: string;
  eventId: string;
  event: { notes: string | null; name: string; eventDate: Date; location: string | null; status: string };
}) {
  const save = async (formData: FormData) => {
    "use server";
    await updateEvent(token, eventId, formData);
  };

  return (
    <Card>
      <div className="mb-3">
        <p className="eyebrow text-[10px]">NOTES · 筆記與設定</p>
        <h2 className="font-serif text-xl mt-0.5">活動備註</h2>
      </div>
      <form action={save} className="space-y-3">
        <input type="hidden" name="name" value={event.name} />
        <input
          type="hidden"
          name="eventDate"
          value={event.eventDate.toISOString().slice(0, 10)}
        />
        <input type="hidden" name="location" value={event.location || ""} />
        <input type="hidden" name="status" value={event.status} />

        <Textarea
          name="notes"
          rows={6}
          defaultValue={event.notes || ""}
          placeholder="任何想記的事 — 餐廳菜單、家族意見、儀式流程…"
          maxLength={2000}
        />
        <div className="flex justify-end">
          <Button type="submit" size="sm" variant="soft">
            儲存備註
          </Button>
        </div>
      </form>
    </Card>
  );
}

// ===================================================================
// Event meta settings (edit / delete)
// ===================================================================

function EventSettings({
  token,
  eventId,
  event,
}: {
  token: string;
  eventId: string;
  event: {
    name: string;
    eventDate: Date;
    location: string | null;
    notes: string | null;
    status: string;
  };
}) {
  const save = async (formData: FormData) => {
    "use server";
    await updateEvent(token, eventId, formData);
  };
  const remove = async () => {
    "use server";
    await deleteEvent(token, eventId);
  };

  const dateValue = event.eventDate.toISOString().slice(0, 10);

  return (
    <details className="card-soft p-5 sm:p-6 mt-8">
      <summary className="cursor-pointer flex items-center justify-between">
        <div>
          <p className="eyebrow text-[10px]">EVENT · 活動本身</p>
          <p className="font-serif text-lg mt-0.5">編輯活動基本資料</p>
        </div>
        <span className="text-xs text-ink-mute">展開 ↓</span>
      </summary>
      <form action={save} className="mt-5 space-y-4">
        <Field label="活動名稱">
          <Input name="name" required defaultValue={event.name} maxLength={50} />
        </Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="日期">
            <Input type="date" name="eventDate" required defaultValue={dateValue} />
          </Field>
          <Field label="地點">
            <Input
              name="location"
              defaultValue={event.location || ""}
              maxLength={100}
            />
          </Field>
        </div>
        <Field label="狀態">
          <Select name="status" defaultValue={event.status}>
            <option value="planning">籌備中</option>
            <option value="done">已完成</option>
            <option value="cancelled">已取消</option>
          </Select>
        </Field>
        <input type="hidden" name="notes" value={event.notes || ""} />
        <div className="flex justify-end">
          <Button type="submit" size="sm">
            儲存
          </Button>
        </div>
      </form>

      <form action={remove} className="mt-6 pt-6 border-t border-line-soft">
        <p className="text-sm text-ink-soft mb-2">
          刪除活動會一併移除其待辦、賓客、預算與抓週紀錄。
        </p>
        <Button type="submit" variant="danger" size="sm">
          刪除整個活動
        </Button>
      </form>
    </details>
  );
}
