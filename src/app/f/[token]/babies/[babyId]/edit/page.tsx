import { notFound } from "next/navigation";
import { requireFamily } from "@/lib/family";
import { prisma } from "@/lib/db";
import { FamilyShell } from "@/components/family/shell";
import { BabyHeader } from "@/components/baby/baby-header";
import { Card } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BackLink } from "@/components/ui/back-link";
import { updateBaby, archiveBaby } from "./actions";

interface PageProps {
  params: Promise<{ token: string; babyId: string }>;
}

export const metadata = { title: "編輯寶寶資料" };

export default async function EditBabyPage({ params }: PageProps) {
  const { token, babyId } = await params;
  const family = await requireFamily(token);
  const baby = await prisma.baby.findFirst({
    where: { id: babyId, familyId: family.id },
  });
  if (!baby) notFound();

  const birthDate = baby.birthDate.toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);

  const update = async (formData: FormData) => {
    "use server";
    await updateBaby(token, babyId, formData);
  };
  const archive = async () => {
    "use server";
    await archiveBaby(token, babyId);
  };

  return (
    <FamilyShell familyName={family.name} token={token} current="dashboard">
      <BackLink href={`/f/${token}/babies/${babyId}`}>
        返回 {baby.nickname || baby.name} 的檔案
      </BackLink>
      <div className="mt-2" />
      <BabyHeader token={token} baby={baby} current="edit" />

      <Card className="max-w-3xl">
        <p className="eyebrow text-[10px]">EDIT · 編輯資料</p>
        <h2 className="font-serif text-xl mt-1 mb-5">基本資料</h2>

        <form action={update} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="姓名">
              <Input
                name="babyName"
                required
                defaultValue={baby.name}
                maxLength={20}
              />
            </Field>
            <Field label="小名 / 暱稱">
              <Input
                name="babyNickname"
                defaultValue={baby.nickname || ""}
                maxLength={20}
              />
            </Field>
          </div>

          <Field label="性別">
            <Select name="gender" defaultValue={baby.gender}>
              <option value="male">👦 男生</option>
              <option value="female">👧 女生</option>
              <option value="other">🌱 不指定</option>
            </Select>
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="出生日期">
              <Input
                type="date"
                name="birthDate"
                required
                defaultValue={birthDate}
                max={today}
              />
            </Field>
            <Field label="出生時間">
              <Input
                type="time"
                name="birthTime"
                defaultValue={baby.birthTime || ""}
              />
            </Field>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="出生體重（公斤）">
              <Input
                type="number"
                inputMode="decimal"
                name="birthWeightG"
                step="0.01"
                min="0"
                max="10"
                defaultValue={
                  baby.birthWeightG ? (baby.birthWeightG / 1000).toFixed(2) : ""
                }
              />
            </Field>
            <Field label="出生身高（公分）">
              <Input
                type="number"
                inputMode="decimal"
                name="birthHeightCm"
                step="0.1"
                min="0"
                max="100"
                defaultValue={baby.birthHeightCm?.toString() || ""}
              />
            </Field>
          </div>

          <Field label="大頭照">
            <Input
              type="file"
              name="avatar"
              accept="image/*"
              className="file:mr-2 file:rounded-full file:border-0 file:bg-terracotta-soft file:text-terracotta-deep file:px-3 file:py-1 file:text-xs"
            />
          </Field>
          <Field label="或貼上大頭照網址">
            <Input
              type="url"
              name="avatarUrl"
              defaultValue={baby.avatarUrl || ""}
              placeholder="https://…"
              maxLength={500}
            />
          </Field>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="submit" size="lg">
              儲存變更
            </Button>
          </div>
        </form>
      </Card>

      <Card className="max-w-3xl mt-6 border-red-100">
        <p className="eyebrow text-[10px] text-red-600">DANGER ZONE</p>
        <h3 className="font-serif text-lg mt-1">封存寶寶檔案</h3>
        <p className="text-sm text-ink-soft mt-2">
          封存後寶寶會從家庭首頁隱藏，但所有紀錄都會完整保留 — 我們不刪除任何資料。
        </p>
        <form action={archive} className="mt-4">
          <Button type="submit" variant="danger" size="sm">
            封存 {baby.nickname || baby.name} 的檔案
          </Button>
        </form>
      </Card>
    </FamilyShell>
  );
}
