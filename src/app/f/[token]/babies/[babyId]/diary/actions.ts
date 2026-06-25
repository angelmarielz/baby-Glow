"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireFamily } from "@/lib/family";
import { saveUploadedImage } from "@/lib/uploads";

const schema = z.object({
  entryDate: z.string().min(1),
  text: z.string().trim().min(1, "請寫點什麼"),
  photoUrl: z.string().optional(),
  author: z.string().optional(),
});

async function requireBaby(token: string, babyId: string) {
  const family = await requireFamily(token);
  const baby = await prisma.baby.findFirst({
    where: { id: babyId, familyId: family.id },
    select: { id: true },
  });
  if (!baby) notFound();
  return baby;
}

export async function addDiaryEntry(
  token: string,
  babyId: string,
  formData: FormData,
) {
  await requireBaby(token, babyId);
  const parsed = schema.parse(Object.fromEntries(formData.entries()));

  const uploadedUrl = await saveUploadedImage(formData.get("photo"));
  const photoUrl = uploadedUrl ?? parsed.photoUrl?.trim() ?? null;

  await prisma.diaryEntry.create({
    data: {
      babyId,
      entryDate: new Date(parsed.entryDate),
      text: parsed.text,
      photoUrl: photoUrl || null,
      author: parsed.author?.trim() || null,
    },
  });

  revalidatePath(`/f/${token}/babies/${babyId}/diary`);
  revalidatePath(`/f/${token}/babies/${babyId}`);
  revalidatePath(`/f/${token}`);
}

export async function deleteDiaryEntry(
  token: string,
  babyId: string,
  entryId: string,
) {
  await requireBaby(token, babyId);
  const entry = await prisma.diaryEntry.findFirst({
    where: { id: entryId, babyId },
    select: { id: true },
  });
  if (!entry) notFound();
  await prisma.diaryEntry.delete({ where: { id: entryId } });
  revalidatePath(`/f/${token}/babies/${babyId}/diary`);
  revalidatePath(`/f/${token}/babies/${babyId}`);
}
