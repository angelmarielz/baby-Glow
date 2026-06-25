"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireFamily } from "@/lib/family";
import { saveUploadedImage } from "@/lib/uploads";

const schema = z.object({
  kind: z.string().min(1),
  title: z.string().trim().min(1, "請填入標題"),
  occurredAt: z.string().min(1),
  description: z.string().optional(),
  photoUrl: z.string().optional(),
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

export async function addMilestone(
  token: string,
  babyId: string,
  formData: FormData,
) {
  await requireBaby(token, babyId);
  const parsed = schema.parse(Object.fromEntries(formData.entries()));

  const uploadedUrl = await saveUploadedImage(formData.get("photo"));
  const photoUrl = uploadedUrl ?? parsed.photoUrl?.trim() ?? null;

  await prisma.milestone.create({
    data: {
      babyId,
      kind: parsed.kind,
      title: parsed.title,
      occurredAt: new Date(parsed.occurredAt),
      description: parsed.description?.trim() || null,
      photoUrl: photoUrl || null,
    },
  });

  revalidatePath(`/f/${token}/babies/${babyId}/milestones`);
  revalidatePath(`/f/${token}/babies/${babyId}`);
  revalidatePath(`/f/${token}`);
}

export async function deleteMilestone(
  token: string,
  babyId: string,
  milestoneId: string,
) {
  await requireBaby(token, babyId);
  const ms = await prisma.milestone.findFirst({
    where: { id: milestoneId, babyId },
    select: { id: true },
  });
  if (!ms) notFound();
  await prisma.milestone.delete({ where: { id: milestoneId } });
  revalidatePath(`/f/${token}/babies/${babyId}/milestones`);
  revalidatePath(`/f/${token}/babies/${babyId}`);
}
