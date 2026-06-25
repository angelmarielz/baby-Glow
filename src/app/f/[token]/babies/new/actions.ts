"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireFamily } from "@/lib/family";

const schema = z.object({
  babyName: z.string().trim().min(1, "請填入寶寶姓名"),
  babyNickname: z.string().trim().optional(),
  gender: z.enum(["male", "female", "other"]).default("other"),
  birthDate: z.string().min(1, "請選擇出生日期"),
  birthTime: z.string().optional(),
  birthWeightG: z
    .string()
    .optional()
    .transform((v) =>
      v && v.trim() !== "" ? Math.round(parseFloat(v) * 1000) : undefined,
    ),
  birthHeightCm: z
    .string()
    .optional()
    .transform((v) =>
      v && v.trim() !== "" ? parseFloat(v) : undefined,
    ),
});

export async function addBabyAction(token: string, formData: FormData) {
  const family = await requireFamily(token);
  const parsed = schema.parse(Object.fromEntries(formData.entries()));

  const baby = await prisma.baby.create({
    data: {
      familyId: family.id,
      name: parsed.babyName,
      nickname: parsed.babyNickname || null,
      gender: parsed.gender,
      birthDate: new Date(parsed.birthDate),
      birthTime: parsed.birthTime || null,
      birthWeightG: parsed.birthWeightG ?? null,
      birthHeightCm: parsed.birthHeightCm ?? null,
    },
  });

  redirect(`/f/${token}/babies/${baby.id}`);
}
