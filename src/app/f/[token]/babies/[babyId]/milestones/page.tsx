import { notFound } from "next/navigation";
import { requireFamily } from "@/lib/family";
import { prisma } from "@/lib/db";
import { FamilyShell } from "@/components/family/shell";
import { BabyHeader } from "@/components/baby/baby-header";
import { Card } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BackLink } from "@/components/ui/back-link";
import { formatDateZh, ageDisplay } from "@/lib/date-utils";
import { MILESTONE_PRESETS } from "@/lib/customs-kb";
import { addMilestone, deleteMilestone } from "./actions";

interface PageProps {
  params: Promise<{ token: string; babyId: string }>;
}

export const metadata = { title: "里程碑" };

export default async function MilestonesPage({ params }: PageProps) {
  const { token, babyId } = await params;
  const family = await requireFamily(token);
  const baby = await prisma.baby.findFirst({
    where: { id: babyId, familyId: family.id },
    include: {
      milestones: { orderBy: { occurredAt: "desc" } },
    },
  });
  if (!baby) notFound();

  const today = new Date().toISOString().slice(0, 10);
  const recordedKinds = new Set(baby.milestones.map((m) => m.kind));

  const addAction = async (formData: FormData) => {
    "use server";
    await addMilestone(token, babyId, formData);
  };
  const removeAction = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") {
      await deleteMilestone(token, babyId, id);
    }
  };

  return (
    <FamilyShell familyName={family.name} token={token} current="dashboard">
      <BackLink href={`/f/${token}/babies/${babyId}`}>
        返回 {baby.nickname || baby.name} 的檔案
      </BackLink>
      <div className="mt-2" />
      <BabyHeader token={token} baby={baby} current="milestones" />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Add form */}
        <Card className="lg:col-span-1 self-start lg:sticky lg:top-20">
          <p className="eyebrow text-[10px]">RECORD · 新增里程碑</p>
          <h3 className="font-serif text-lg mt-1 mb-4">紀錄一個第一次</h3>
          <form action={addAction} className="space-y-4">
            <Field label="類型">
              <Select name="kind" defaultValue="first_smile">
                {MILESTONE_PRESETS.map((p) => (
                  <option key={p.kind} value={p.kind}>
                    {p.emoji} {p.title}
                  </option>
                ))}
                <option value="custom">✏️ 自訂</option>
              </Select>
            </Field>
            <Field label="標題" hint="可改寫成更口語的描述">
              <Input
                name="title"
                required
                placeholder="例：第一次自己翻身、第一次說『媽媽』"
                maxLength={40}
              />
            </Field>
            <Field label="發生日期">
              <Input
                type="date"
                name="occurredAt"
                required
                defaultValue={today}
                max={today}
              />
            </Field>
            <Field label="當時的小故事" hint="（選填）">
              <Textarea
                name="description"
                rows={3}
                placeholder="當時的情境、誰看到的、寶寶的表情…"
                maxLength={500}
              />
            </Field>
            <Field label="相片" hint="可上傳或貼網址，二擇一即可">
              <Input
                type="file"
                name="photo"
                accept="image/*"
                className="file:mr-2 file:rounded-full file:border-0 file:bg-terracotta-soft file:text-terracotta-deep file:px-3 file:py-1 file:text-xs"
              />
            </Field>
            <Field label="或貼上相片網址">
              <Input
                type="url"
                name="photoUrl"
                placeholder="https://…"
                maxLength={500}
              />
            </Field>
            <Button type="submit" className="w-full">
              紀錄這個里程碑
            </Button>
          </form>
        </Card>

        {/* Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Suggested next milestones */}
          {recordedKinds.size < MILESTONE_PRESETS.length && (
            <Card>
              <p className="eyebrow text-[10px]">SUGGESTIONS · 還可以紀錄</p>
              <h3 className="font-serif text-lg mt-1 mb-3">推薦里程碑</h3>
              <div className="flex flex-wrap gap-2">
                {MILESTONE_PRESETS.filter(
                  (p) => !recordedKinds.has(p.kind),
                ).map((p) => (
                  <span
                    key={p.kind}
                    className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-paper-deep text-ink-soft"
                  >
                    <span>{p.emoji}</span>
                    {p.title}
                    {p.typicalMonth && (
                      <span className="text-[10px] text-ink-mute">
                        · 約 {p.typicalMonth} 個月
                      </span>
                    )}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-ink-mute mt-3">
                時間點僅為一般參考 — 每個寶寶的步調不同，不必照表操課。
              </p>
            </Card>
          )}

          {/* Recorded timeline */}
          {baby.milestones.length === 0 ? (
            <EmptyState
              icon="✨"
              title="尚未紀錄任何里程碑"
              description="左邊表單可以紀錄寶寶的第一次。"
            />
          ) : (
            <ol className="space-y-3">
              {baby.milestones.map((m) => {
                const preset = MILESTONE_PRESETS.find((p) => p.kind === m.kind);
                return (
                  <li key={m.id} className="card-soft p-4 sm:p-5 flex gap-4">
                    <div className="text-3xl shrink-0">
                      {preset?.emoji || "🌟"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-3 mb-1">
                        <h4 className="font-serif text-lg text-ink">
                          {m.title}
                        </h4>
                        <span className="text-xs text-ink-soft shrink-0">
                          {ageDisplay(baby.birthDate, m.occurredAt)}
                        </span>
                      </div>
                      <p className="text-[11px] text-ink-mute">
                        {formatDateZh(m.occurredAt)}
                      </p>
                      {m.description && (
                        <p className="text-sm text-ink-soft mt-2 leading-relaxed whitespace-pre-line">
                          {m.description}
                        </p>
                      )}
                      {m.photoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={m.photoUrl}
                          alt={m.title}
                          className="mt-3 rounded-lg max-h-72 w-auto"
                        />
                      )}
                      <div className="mt-3">
                        <form action={removeAction} className="inline">
                          <input type="hidden" name="id" value={m.id} />
                          <button
                            type="submit"
                            className="text-[11px] text-ink-mute hover:text-red-600"
                          >
                            刪除
                          </button>
                        </form>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </FamilyShell>
  );
}
