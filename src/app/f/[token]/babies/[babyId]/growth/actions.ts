"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireFamily } from "@/lib/family";
import { notFound } from "next/navigation";

const schema = z.object({
  measuredAt: z.string().min(1),
  heightCm: z.string().optional(),
  weightKg: z.string().optional(),
  headCircCm: z.string().optional(),
  note: z.string().optional(),
});

function parseOptionalFloat(v: string | undefined): number | null {
  if (!v || v.trim() === "") return null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
}

export async function addGrowthMetric(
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
  const heightCm = parseOptionalFloat(parsed.heightCm);
  const weightKg = parseOptionalFloat(parsed.weightKg);
  const headCircCm = parseOptionalFloat(parsed.headCircCm);

  if (heightCm === null && weightKg === null && headCircCm === null) {
    throw new Error("身高、體重、頭圍至少要填一項");
  }

  await prisma.growthMetric.create({
    data: {
      babyId,
      measuredAt: new Date(parsed.measuredAt),
      heightCm,
      weightG: weightKg !== null ? Math.round(weightKg * 1000) : null,
      headCircCm,
      note: parsed.note?.trim() || null,
    },
  });

  revalidatePath(`/f/${token}/babies/${babyId}/growth`);
  revalidatePath(`/f/${token}/babies/${babyId}`);
  revalidatePath(`/f/${token}`);
}

export async function deleteGrowthMetric(
  token: string,
  babyId: string,
  metricId: string,
) {
  const family = await requireFamily(token);
  const metric = await prisma.growthMetric.findFirst({
    where: { id: metricId, baby: { id: babyId, familyId: family.id } },
    select: { id: true },
  });
  if (!metric) notFound();
  await prisma.growthMetric.delete({ where: { id: metricId } });
  revalidatePath(`/f/${token}/babies/${babyId}/growth`);
  revalidatePath(`/f/${token}/babies/${babyId}`);
}
