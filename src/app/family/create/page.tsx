import Link from "next/link";
import { Field, Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createFamilyAction } from "./actions";

export const metadata = { title: "建立家庭" };

export default function CreateFamilyPage() {
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="min-h-screen flex flex-col bg-paper bg-paper-grain">
      <header className="border-b border-line-soft">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link
            href="/"
            className="font-serif text-lg text-ink hover:text-terracotta-deep"
          >
            寶寶成長
          </Link>
          <Link
            href="/"
            className="text-sm text-ink-soft hover:text-terracotta-deep"
          >
            返回首頁
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="text-center mb-10">
            <p className="eyebrow">STEP 1 / 1 · 開始旅程</p>
            <h1 className="font-serif text-3xl sm:text-4xl mt-2 mb-3">
              建立屬於我們家的紀錄
            </h1>
            <p className="text-ink-soft text-sm sm:text-base max-w-xl mx-auto">
              先告訴我們家庭名稱、第一位寶寶的基本資料即可。
              <br />
              完成後會給你一個專屬連結，分享給家人即可一起紀錄。
            </p>
          </div>

          <form
            action={createFamilyAction}
            className="card-soft p-6 sm:p-8 space-y-6"
          >
            <section className="space-y-4">
              <div>
                <p className="eyebrow">FAMILY · 家庭</p>
                <p className="font-serif text-xl mt-1">家庭資訊</p>
              </div>
              <Field
                label="家庭名稱"
                hint="例：陳家小寶 / 黃媽媽育兒記"
              >
                <Input
                  name="familyName"
                  placeholder="例：陳家小寶日誌"
                  required
                  maxLength={30}
                />
              </Field>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="你的名字（選填）" hint="顯示在指派待辦時">
                  <Input
                    name="creatorName"
                    placeholder="例：怡君"
                    maxLength={20}
                  />
                </Field>
                <Field label="與寶寶的關係（選填）">
                  <Select name="creatorRelation" defaultValue="">
                    <option value="">— 請選擇 —</option>
                    <option>媽媽</option>
                    <option>爸爸</option>
                    <option>阿嬤</option>
                    <option>阿公</option>
                    <option>外婆</option>
                    <option>外公</option>
                    <option>姑姑</option>
                    <option>叔叔</option>
                    <option>阿姨</option>
                    <option>舅舅</option>
                    <option>哥哥</option>
                    <option>姊姊</option>
                  </Select>
                </Field>
              </div>
            </section>

            <div className="divider-soft" />

            <section className="space-y-4">
              <div>
                <p className="eyebrow">BABY · 寶寶</p>
                <p className="font-serif text-xl mt-1">寶寶基本資料</p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="姓名" hint="寶寶的正式姓名">
                  <Input
                    name="babyName"
                    placeholder="例：陳小寶"
                    required
                    maxLength={20}
                  />
                </Field>
                <Field label="小名 / 暱稱（選填）">
                  <Input
                    name="babyNickname"
                    placeholder="例：寶弟、糖糖"
                    maxLength={20}
                  />
                </Field>
              </div>

              <Field label="性別">
                <div className="flex gap-2">
                  <RadioCard name="gender" value="male" label="男生" emoji="👦" />
                  <RadioCard name="gender" value="female" label="女生" emoji="👧" />
                  <RadioCard
                    name="gender"
                    value="other"
                    label="不指定"
                    emoji="🌱"
                    defaultChecked
                  />
                </div>
              </Field>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field
                  label="出生日期"
                  hint="系統會自動算好滿月、收涎、周歲等日期"
                >
                  <Input
                    type="date"
                    name="birthDate"
                    required
                    defaultValue={today}
                    max={today}
                  />
                </Field>
                <Field label="出生時間（選填）" hint="紀念用，可填可不填">
                  <Input
                    type="time"
                    name="birthTime"
                    placeholder="例：09:24"
                  />
                </Field>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="出生體重（公斤）" hint="例：3.2">
                  <Input
                    type="number"
                    inputMode="decimal"
                    name="birthWeightG"
                    placeholder="3.2"
                    step="0.01"
                    min="0"
                    max="10"
                  />
                </Field>
                <Field label="出生身高（公分）" hint="例：50">
                  <Input
                    type="number"
                    inputMode="decimal"
                    name="birthHeightCm"
                    placeholder="50"
                    step="0.1"
                    min="0"
                    max="100"
                  />
                </Field>
              </div>
            </section>

            <div className="pt-2 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <p className="text-[11px] text-ink-mute">
                建立後會立即跳轉到家庭首頁。連結內含密鑰，請妥善保管。
              </p>
              <Button type="submit" size="lg">
                建立家庭，開始紀錄
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

function RadioCard({
  name,
  value,
  label,
  emoji,
  defaultChecked,
}: {
  name: string;
  value: string;
  label: string;
  emoji: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex-1 cursor-pointer">
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <span className="flex items-center justify-center gap-2 py-3 rounded-lg border border-line text-sm text-ink-soft transition peer-checked:border-terracotta peer-checked:bg-terracotta-tint peer-checked:text-terracotta-deep">
        <span>{emoji}</span>
        {label}
      </span>
    </label>
  );
}
