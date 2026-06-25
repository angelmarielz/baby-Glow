import { requireFamily } from "@/lib/family";
import { FamilyShell } from "@/components/family/shell";
import { BackLink } from "@/components/ui/back-link";
import { Field, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addBabyAction } from "./actions";

interface PageProps {
  params: Promise<{ token: string }>;
}

export const metadata = { title: "新增寶寶" };

export default async function NewBabyPage({ params }: PageProps) {
  const { token } = await params;
  const family = await requireFamily(token);
  const today = new Date().toISOString().slice(0, 10);

  const action = async (formData: FormData) => {
    "use server";
    await addBabyAction(token, formData);
  };

  return (
    <FamilyShell familyName={family.name} token={token} current="dashboard">
      <BackLink href={`/f/${token}`}>返回家庭首頁</BackLink>

      <header className="mt-4 mb-8">
        <p className="eyebrow">NEW BABY · 新增寶寶</p>
        <h1 className="font-serif text-3xl mt-2">再加一位寶貝</h1>
        <p className="text-ink-soft text-sm mt-2 max-w-xl">
          一個家庭可以同時紀錄多位寶寶，每位寶寶都會有獨立的成長紀錄與習俗時程。
        </p>
      </header>

      <form action={action} className="card-soft p-6 sm:p-8 space-y-5 max-w-3xl">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="姓名">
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
            <Input type="time" name="birthTime" />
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

        <div className="pt-2 flex justify-end">
          <Button type="submit" size="lg">
            新增寶寶
          </Button>
        </div>
      </form>
    </FamilyShell>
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
