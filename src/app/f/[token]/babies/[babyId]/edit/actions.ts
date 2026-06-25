"use server";

import { revalidatePath } from "next/cache";
import { redirect, notFound } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireFamily } from "@/lib/family";
import { saveUploadedImage } from "@/lib/uploads";

const schema = z.object({
  babyName: z.string().trim().min(1, "請填入寶寶姓名"),
  babyNickname: z.string().trim().optional(),
  gender: z.enum(["male", "female", "other"]).default("other"),
  birthDate: z.string().min(1),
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
  avatarUrl: z.string().optional(),
});

export async function updateBaby(
  token: string,
  babyId: string,
  formData: FormData,
) {
  const family = await requireFamily(token);
  const baby = await prisma.baby.findFirst({
    where: { id: babyId, familyId: family.id },
    select: { id: true },
  });
  if (!baby) notFound();

  const parsed = schema.parse(Object.fromEntries(formData.entries()));
  const uploadedUrl = await saveUploadedImage(formData.get("avatar"));
  const avatarUrl = uploadedUrl ?? parsed.avatarUrl?.trim() ?? null;

  await prisma.baby.update({
    where: { id: babyId },
    data: {
      name: parsed.babyName,
      nickname: parsed.babyNickname || null,
      gender: parsed.gender,
      birthDate: new Date(parsed.birthDate),
      birthTime: parsed.birthTime || null,
      birthWeightG: parsed.birthWeightG ?? null,
      birthHeightCm: parsed.birthHeightCm ?? null,
      avatarUrl: avatarUrl || null,
    },
  });

  revalidatePath(`/f/${token}/babies/${babyId}`);
  revalidatePath(`/f/${token}`);
  redirect(`/f/${token}/babies/${babyId}`);
}

export async function archiveBaby(token: string, babyId: string) {
  const family = await requireFamily(token);
  const baby = await prisma.baby.findFirst({
    where: { id: babyId, familyId: family.id },
    select: { id: true },
  });
  if (!baby) notFound();
  await prisma.baby.update({
    where: { id: babyId },
    data: { isArchived: true },
  });
  revalidatePath(`/f/${token}`);
  redirect(`/f/${token}`);
}
