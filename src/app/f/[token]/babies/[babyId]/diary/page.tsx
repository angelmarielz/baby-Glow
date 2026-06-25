import { notFound } from "next/navigation";
import { requireFamily } from "@/lib/family";
import { prisma } from "@/lib/db";
import { FamilyShell } from "@/components/family/shell";
import { BabyHeader } from "@/components/baby/baby-header";
import { Card } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BackLink } from "@/components/ui/back-link";
import { formatDateZh, ageDisplay } from "@/lib/date-utils";
import { addDiaryEntry, deleteDiaryEntry } from "./actions";
import { format } from "date-fns";

interface PageProps {
  params: Promise<{ token: string; babyId: string }>;
}

export const metadata = { title: "相片日記" };

export default async function DiaryPage({ params }: PageProps) {
  const { token, babyId } = await params;
  const family = await requireFamily(token);
  const baby = await prisma.baby.findFirst({
    where: { id: babyId, familyId: family.id },
    include: {
      diaryEntries: { orderBy: { entryDate: "desc" } },
    },
  });
  if (!baby) notFound();

  const today = new Date().toISOString().slice(0, 10);

  // 依年月分群
  const grouped = new Map<
    string,
    Array<(typeof baby.diaryEntries)[number]>
  >();
  for (const entry of baby.diaryEntries) {
    const key = format(entry.entryDate, "yyyy年M月");
    const arr = grouped.get(key) || [];
    arr.push(entry);
    grouped.set(key, arr);
  }

  const addAction = async (formData: FormData) => {
    "use server";
    await addDiaryEntry(token, babyId, formData);
  };
  const removeAction = async (formData: FormData) => {
    "use server";
    const id = formData.get("id");
    if (typeof id === "string") {
      await deleteDiaryEntry(token, babyId, id);
    }
  };

  return (
    <FamilyShell familyName={family.name} token={token} current="dashboard">
      <BackLink href={`/f/${token}/babies/${babyId}`}>
        返回 {baby.nickname || baby.name} 的檔案
      </BackLink>
      <div className="mt-2" />
      <BabyHeader token={token} baby={baby} current="diary" />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Add form */}
        <Card className="lg:col-span-1 self-start lg:sticky lg:top-20">
          <p className="eyebrow text-[10px]">WRITE · 寫日記</p>
          <h3 className="font-serif text-lg mt-1 mb-4">記錄今天的小事</h3>
          <form action={addAction} className="space-y-4">
            <Field label="日期">
              <Input
                type="date"
                name="entryDate"
                required
                defaultValue={today}
                max={today}
              />
            </Field>
            <Field label="今天發生什麼事？">
              <Textarea
                name="text"
                rows={5}
                required
                placeholder="例：今天第一次帶小寶去公園盪鞦韆，他笑到流口水，外婆說他爸小時候也是這樣 :)"
                maxLength={2000}
              />
            </Field>
            <Field label="相片（選填）">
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
            <Field label="作者（選填）" hint="例：媽媽、阿嬤">
              <Input name="author" maxLength={20} />
            </Field>
            <Button type="submit" className="w-full">
              寫進日記
            </Button>
          </form>
        </Card>

        {/* Diary feed grouped by month */}
        <div className="lg:col-span-2 space-y-8">
          {baby.diaryEntries.length === 0 ? (
            <EmptyState
              icon="📖"
              title="尚未寫日記"
              description="從今天開始，每天紀錄一點點，幾年後翻回來會很感動。"
            />
          ) : (
            Array.from(grouped.entries()).map(([month, entries]) => (
              <section key={month}>
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="font-serif text-xl text-ink">{month}</h3>
                  <div className="flex-1 h-px bg-line" />
                  <span className="text-xs text-ink-mute">
                    {entries.length} 篇
                  </span>
                </div>
                <ol className="space-y-3">
                  {entries.map((entry) => (
                    <li key={entry.id} className="card-soft p-4 sm:p-5">
                      <div className="flex items-baseline justify-between gap-3 mb-2">
                        <div>
                          <p className="font-serif text-base text-ink">
                            {formatDateZh(entry.entryDate)}
                          </p>
                          <p className="text-[11px] text-ink-mute mt-0.5">
                            {ageDisplay(baby.birthDate, entry.entryDate)}
                            {entry.author && ` · ${entry.author}`}
                          </p>
                        </div>
                        <form action={removeAction} className="inline">
                          <input type="hidden" name="id" value={entry.id} />
                          <button
                            type="submit"
                            className="text-[11px] text-ink-mute hover:text-red-600"
                          >
                            刪除
                          </button>
                        </form>
                      </div>
                      <p className="text-sm text-ink leading-relaxed whitespace-pre-line">
                        {entry.text}
                      </p>
                      {entry.photoUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={entry.photoUrl}
                          alt=""
                          className="mt-3 rounded-lg max-h-96 w-auto"
                        />
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            ))
          )}
        </div>
      </div>
    </FamilyShell>
  );
}
