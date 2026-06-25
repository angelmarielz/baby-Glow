"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createFamilyWithBaby } from "@/lib/family";

const schema = z.object({
  familyName: z.string().trim().min(1, "請填入家庭名稱"),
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
  creatorName: z.string().trim().optional(),
  creatorRelation: z.string().trim().optional(),
});

export async function createFamilyAction(formData: FormData) {
  const raw = Object.fromEntries(formData.entries());
  const parsed = schema.parse(raw);

  const family = await createFamilyWithBaby({
    familyName: parsed.familyName,
    babyName: parsed.babyName,
    babyNickname: parsed.babyNickname,
    gender: parsed.gender,
    birthDate: new Date(parsed.birthDate),
    birthTime: parsed.birthTime,
    birthWeightG: parsed.birthWeightG,
    birthHeightCm: parsed.birthHeightCm,
    creatorName: parsed.creatorName,
    creatorRelation: parsed.creatorRelation,
  });

  redirect(`/f/${family.editToken}?welcome=1`);
}
