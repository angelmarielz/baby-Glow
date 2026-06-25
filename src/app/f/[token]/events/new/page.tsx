import { notFound } from "next/navigation";
import { requireFamily } from "@/lib/family";
import { FamilyShell } from "@/components/family/shell";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BackLink } from "@/components/ui/back-link";
import { Pill } from "@/components/ui/pill";
import { CUSTOMS_KB, findCustom } from "@/lib/customs-kb";
import { customDate, formatDateZh } from "@/lib/date-utils";
import { createEventAction } from "./actions";

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ customSlug?: string; babyId?: string }>;
}

export const metadata = { title: "新增活動" };

export default async function NewEventPage({ params, searchParams }: PageProps) {
  const { token } = await params;
  const sp = await searchParams;
  const family = await requireFamily(token);

  if (family.babies.length === 0) {
    notFound();
  }

  const customSlug = sp.customSlug;
  const custom = customSlug ? findCustom(customSlug) : undefined;
  const initialBabyId = sp.babyId || family.babies[0].id;
  const initialBaby = family.babies.find((b) => b.id === initialBabyId);

  // 預設活動名稱與日期
  let defaultName = "";
  let defaultDate = new Date().toISOString().slice(0, 10);
  if (custom && initialBaby) {
    defaultName = `${initialBaby.nickname || initialBaby.name}的${custom.title}`;
    defaultDate = customDate(custom.slug, initialBaby.birthDate)
      .toISOString()
      .slice(0, 10);
  }

  const action = async (formData: FormData) => {
    "use server";
    await createEventAction(token, formData);
  };

  return (
    <FamilyShell familyName={family.name} token={token} current="events">
      <BackLink href={`/f/${token}/events`}>返回活動列表</BackLink>

      <header className="mt-4 mb-8">
        <p className="eyebrow">NEW EVENT · 新增活動</p>
        <h1 className="font-serif text-3xl sm:text-4xl mt-2">
          {custom ? `籌備 ${custom.title}` : "建立活動"}
        </h1>
        {custom && (
          <div className="mt-3 flex items-center gap-2">
            <Pill tone={custom.tone}>{custom.whenLabel}</Pill>
            <p className="text-sm text-ink-soft">{custom.oneLiner}</p>
          </div>
        )}
      </header>

      <form action={action} className="card-soft p-6 sm:p-8 space-y-5 max-w-3xl">
        <Field label="為哪位寶寶籌備？">
          <Select name="babyId" defaultValue={initialBabyId} required>
            {family.babies.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nickname || b.name}
              </option>
            ))}
          </Select>
        </Field>

        {!custom ? (
          <Field label="參考的習俗" hint="選擇後會自動帶入建議清單">
            <Select name="customSlug" defaultValue="">
              <option value="">— 自訂活動（不套用習俗範本）—</option>
              {CUSTOMS_KB.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.title} · {c.whenLabel}
                </option>
              ))}
            </Select>
          </Field>
        ) : (
          <input type="hidden" name="customSlug" value={custom.slug} />
        )}

        <Field label="活動名稱">
          <Input
            name="name"
            required
            defaultValue={defaultName}
            placeholder="例：小寶的滿月酒"
            maxLength={50}
          />
        </Field>

        <div className="grid sm:grid-cols-2 gap-4">
          <Field
            label="活動日期"
            hint={
              custom && initialBaby
                ? `建議：${formatDateZh(customDate(custom.slug, initialBaby.birthDate))}`
                : undefined
            }
          >
            <Input
              type="date"
              name="eventDate"
              required
              defaultValue={defaultDate}
            />
          </Field>
          <Field label="地點（選填）">
            <Input
              name="location"
              placeholder="例：家中 / 大園餐廳"
              maxLength={100}
            />
          </Field>
        </div>

        <Field label="備註" hint="（選填）放任何想記的訊息">
          <Textarea
            name="notes"
            rows={3}
            placeholder="例：阿嬤想找在台中辦、預算約 3 萬"
            maxLength={1000}
          />
        </Field>

        {custom && (
          <div className="rounded-lg bg-paper-warm p-4 space-y-3">
            <p className="text-sm font-medium text-ink">籌備建議</p>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="importChecklist"
                defaultChecked
                className="mt-1"
              />
              <span className="text-sm text-ink-soft leading-relaxed">
                一鍵帶入「{custom.title}」的{custom.checklist.length} 項建議待辦
                <br />
                <span className="text-[11px] text-ink-mute">
                  匯入後可在活動頁編輯、指派給家人、勾銷完成
                </span>
              </span>
            </label>
            {custom.slug === "zhua_zhou" && (
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="importZhuaZhou"
                  defaultChecked
                  className="mt-1"
                />
                <span className="text-sm text-ink-soft leading-relaxed">
                  一鍵帶入 11 樣傳統抓週物品
                  <br />
                  <span className="text-[11px] text-ink-mute">
                    匯入後可在活動頁編輯、增刪、紀錄寶寶當天抓取的順序
                  </span>
                </span>
              </label>
            )}
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <Button type="submit" size="lg">
            建立活動
          </Button>
        </div>
      </form>
    </FamilyShell>
  );
}
